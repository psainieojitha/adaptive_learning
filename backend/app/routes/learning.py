import datetime
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel
from app.db import get_db, Representation, Interaction, KnowledgeState, LearnerProfile, RecommendationLog
from app.routes.auth import get_current_user, User
from app.ml.content_intelligence import content_intelligence
from app.ml.knowledge_tracing import bkt_model, forgetting_model
from app.ml.bandit_engine import bandit_engine
from app.ml.fslsm_engine import FSLSMEngine

router = APIRouter(prefix="/learning", tags=["learning"])
fslsm_predictor = FSLSMEngine()

# Pydantic Schemas
class TelemetrySubmit(BaseModel):
    representation_id: int
    time_spent: float
    quiz_score: Optional[float] = None # 0.0 to 1.0 (from quiz submissions)
    feedback_score: Optional[float] = None # 0.0 to 1.0
    confidence_before: Optional[float] = None
    confidence_after: Optional[float] = None
    navigation_jump_count: int = 0
    interaction_count: int = 0
    reflection_time: float = 0.0
    content_revisit_rate: float = 0.0

class TopicResponse(BaseModel):
    topic: str
    title: str
    description: str
    representations: List[dict]

@router.get("/topics/{topic_name}")
def get_topic_data(topic_name: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    Fetches the representations for a topic.
    If the representations do not exist in the database, generates them and caches them in DB.
    """
    normalized_name = topic_name.strip().lower()
    
    # Query database for existing representations of this topic
    db_reprs = db.query(Representation).filter(Representation.topic == normalized_name).all()
    
    if not db_reprs:
        # Generate representations
        generated = content_intelligence.get_representations(normalized_name)
        
        db_reprs = []
        for repr_type, metadata in generated["representations"].items():
            db_repr = Representation(
                topic=normalized_name,
                representation_type=repr_type,
                visual_density=metadata["visual_density"],
                interactivity=metadata["interactivity"],
                cognitive_load=metadata["cognitive_load"],
                difficulty=metadata["difficulty"],
                content_data=metadata["data"]
            )
            db.add(db_repr)
            db_reprs.append(db_repr)
        db.commit()
        for repr in db_reprs:
            db.refresh(repr)
            
    # Load or initialize knowledge state for this user/topic
    ks = db.query(KnowledgeState).filter(
        KnowledgeState.user_id == current_user.id,
        KnowledgeState.topic == normalized_name
    ).first()
    
    if not ks:
        ks = KnowledgeState(
            user_id=current_user.id,
            topic=normalized_name,
            mastery_score=0.15, # BKT initial prior p_l0
            retention_score=1.0,
            confidence_score=0.5
        )
        db.add(ks)
        db.commit()
        db.refresh(ks)
        
    # Standardize output response format
    result_reprs = []
    for r in db_reprs:
        result_reprs.append({
            "id": r.id,
            "topic": r.topic,
            "representation_type": r.representation_type,
            "visual_density": r.visual_density,
            "interactivity": r.interactivity,
            "cognitive_load": r.cognitive_load,
            "difficulty": r.difficulty,
            "content_data": r.content_data
        })
        
    # Get topic summary description
    raw_content = content_intelligence.get_representations(normalized_name)
    
    return {
        "topic": normalized_name,
        "title": raw_content.get("title", topic_name.title()),
        "description": raw_content.get("description", ""),
        "representations": result_reprs,
        "knowledge_state": {
            "mastery_score": ks.mastery_score,
            "retention_score": ks.retention_score,
            "confidence_score": ks.confidence_score
        }
    }

@router.post("/telemetry")
def submit_telemetry(telemetry: TelemetrySubmit, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    Submits telemetry data of a student interaction.
    Triggers:
    1. Knowledge Tracing (BKT) update if a quiz was taken.
    2. Spaced Repetition (Forgetting Curve) update.
    3. Contextual Bandit (LinUCB) parameter update.
    4. Refined FSLSM classifier prediction to update style profile.
    """
    # 1. Look up representation
    representation = db.query(Representation).filter(Representation.id == telemetry.representation_id).first()
    if not representation:
        raise HTTPException(status_code=404, detail="Representation not found")
        
    topic = representation.topic
    
    # 2. Get past interaction count for revisit rate calculation
    revisit_count = db.query(Interaction).filter(
        Interaction.user_id == current_user.id,
        Interaction.representation_id == telemetry.representation_id
    ).count()
    
    # Save interaction log
    interaction = Interaction(
        user_id=current_user.id,
        representation_id=telemetry.representation_id,
        time_spent=telemetry.time_spent,
        quiz_score=telemetry.quiz_score,
        feedback_score=telemetry.feedback_score,
        confidence_before=telemetry.confidence_before,
        confidence_after=telemetry.confidence_after,
        navigation_jump_count=telemetry.navigation_jump_count,
        interaction_count=telemetry.interaction_count,
        reflection_time=telemetry.reflection_time,
        content_revisit_rate=float(revisit_count)
    )
    db.add(interaction)
    db.commit()
    db.refresh(interaction)
    
    # 3. Retrieve or create KnowledgeState
    ks = db.query(KnowledgeState).filter(
        KnowledgeState.user_id == current_user.id,
        KnowledgeState.topic == topic
    ).first()
    
    if not ks:
        ks = KnowledgeState(user_id=current_user.id, topic=topic, mastery_score=0.15)
        db.add(ks)
        db.commit()
        db.refresh(ks)
        
    # Keep track of old mastery for updates
    old_mastery = ks.mastery_score
    
    # A. Update BKT Mastery if quiz is submitted
    if telemetry.quiz_score is not None:
        # Determine correct/incorrect binary outcome based on score thresholds (e.g. >= 0.70 is correct/pass)
        is_correct = telemetry.quiz_score >= 0.70
        new_mastery = bkt_model.update_mastery(old_mastery, is_correct)
        ks.mastery_score = new_mastery
        
    # B. Update Retention using forgetting curve
    # Calculate elapsed hours since last interaction or set to 0 (just reviewed)
    last_interaction = db.query(Interaction).join(Representation).filter(
        Interaction.user_id == current_user.id,
        Representation.topic == topic,
        Interaction.id != interaction.id # exclude current one
    ).order_by(Interaction.created_at.desc()).first()
    
    current_time = datetime.datetime.utcnow()
    
    if last_interaction:
        last_study_time = last_interaction.created_at
    else:
        last_study_time = current_time # first time learning it
        
    # Calc number of topic reviews
    total_reviews = db.query(Interaction).join(Representation).filter(
        Interaction.user_id == current_user.id,
        Representation.topic == topic
    ).count()
    
    # Update retention
    ks.retention_score = forgetting_model.calculate_retention(
        last_study_time=last_study_time,
        current_time=current_time,
        mastery=ks.mastery_score,
        reviews_count=total_reviews
    )
    
    # C. Update confidence if feedback was submitted
    if telemetry.confidence_after is not None:
        ks.confidence_score = telemetry.confidence_after
        
    ks.updated_at = current_time
    db.commit()
    db.refresh(ks)
    
    # 4. Contextual Bandit Parameters Update
    # Reward formulation: linear combination of quiz performance, feedback and retention
    # Map nulls to defaults
    r_quiz = telemetry.quiz_score if telemetry.quiz_score is not None else 0.70
    r_feedback = telemetry.feedback_score if telemetry.feedback_score is not None else 0.80
    r_retention = ks.retention_score
    
    reward = 0.5 * r_quiz + 0.3 * r_feedback + 0.2 * r_retention
    
    profile = db.query(LearnerProfile).filter(LearnerProfile.user_id == current_user.id).first()
    
    bandit_engine.update(
        db=db,
        profile=profile,
        knowledge_state=ks,
        chosen_arm=representation.representation_type,
        reward=reward
    )
    
    # Log recommended actual reward match in logs
    last_recommendation_log = db.query(RecommendationLog).filter(
        RecommendationLog.user_id == current_user.id,
        RecommendationLog.recommended_representation == representation.representation_type
    ).order_by(RecommendationLog.created_at.desc()).first()
    
    if last_recommendation_log and last_recommendation_log.actual_reward is None:
        last_recommendation_log.actual_reward = reward
        db.commit()
        
    # 5. Dynamic FSLSM Refinement
    # Compute aggregate telemetry statistics over all student interactions
    all_interactions = db.query(Interaction).filter(Interaction.user_id == current_user.id).all()
    
    if len(all_interactions) >= 3: # Wait for a few interactions to make telemetry training stable
        agg = {
            "interaction_count": len(all_interactions),
            "reflection_time_avg": float(sum(i.reflection_time for i in all_interactions) / len(all_interactions)),
            "time_visual_content": 0.0,
            "time_text_content": 0.0,
            "quiz_score_visual": [],
            "quiz_score_text": [],
            "content_revisit_rate": float(sum(i.content_revisit_rate for i in all_interactions) / len(all_interactions)),
            "avg_session_length": float(sum(i.time_spent for i in all_interactions) / len(all_interactions)),
            "navigation_jump_count": sum(i.navigation_jump_count for i in all_interactions),
            "visual_text_ratio": 1.0,
            "theory_practice_ratio": 1.0
        }
        
        theory_time = 0.0
        practice_time = 0.0
        
        # Categorize times and scores by representation type
        for idx_int in all_interactions:
            rep = idx_int.representation
            if rep:
                is_visual = rep.representation_type in ["Simulation", "Visual", "MindMap"]
                if is_visual:
                    agg["time_visual_content"] += idx_int.time_spent
                    if idx_int.quiz_score is not None:
                        agg["quiz_score_visual"].append(idx_int.quiz_score)
                else:
                    agg["time_text_content"] += idx_int.time_spent
                    if idx_int.quiz_score is not None:
                        agg["quiz_score_text"].append(idx_int.quiz_score)
                        
                is_practice = rep.representation_type in ["Simulation", "Exercise", "Recall"]
                if is_practice:
                    practice_time += idx_int.time_spent
                else:
                    theory_time += idx_int.time_spent
                    
        # Post-process list averages and ratios
        agg["quiz_score_visual"] = float(sum(agg["quiz_score_visual"]) / len(agg["quiz_score_visual"]) * 100) if agg["quiz_score_visual"] else 75.0
        agg["quiz_score_text"] = float(sum(agg["quiz_score_text"]) / len(agg["quiz_score_text"]) * 100) if agg["quiz_score_text"] else 75.0
        
        if agg["time_text_content"] > 0:
            agg["visual_text_ratio"] = float(agg["time_visual_content"] / agg["time_text_content"])
        else:
            agg["visual_text_ratio"] = 3.0 if agg["time_visual_content"] > 0 else 1.0
            
        if theory_time > 0:
            agg["theory_practice_ratio"] = float(practice_time / theory_time)
        else:
            agg["theory_practice_ratio"] = 1.0
            
        # Run FSLSM Random Forest Inference
        predictions = fslsm_predictor.predict(agg)
        
        # Update profile
        if profile:
            profile.visual_score = predictions["visual"]
            profile.verbal_score = predictions["verbal"]
            profile.active_score = predictions["active"]
            profile.reflective_score = predictions["reflective"]
            profile.sensing_score = predictions["sensing"]
            profile.intuitive_score = predictions["intuitive"]
            profile.sequential_score = predictions["sequential"]
            profile.global_score = predictions["global"]
            db.commit()
            db.refresh(profile)
            
    # Format return profile output
    current_profile = {
        "active": profile.active_score if profile else 0.5,
        "reflective": profile.reflective_score if profile else 0.5,
        "visual": profile.visual_score if profile else 0.5,
        "verbal": profile.verbal_score if profile else 0.5,
        "sensing": profile.sensing_score if profile else 0.5,
        "intuitive": profile.intuitive_score if profile else 0.5,
        "sequential": profile.sequential_score if profile else 0.5,
        "global": profile.global_score if profile else 0.5
    }
    
    return {
        "status": "success",
        "knowledge_state": {
            "mastery_score": ks.mastery_score,
            "retention_score": ks.retention_score,
            "confidence_score": ks.confidence_score
        },
        "learner_profile": current_profile
    }

import pypdf
import io

@router.post("/upload")
async def upload_topic_document(
    topic_name: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    normalized_name = topic_name.strip().lower()
    
    # 1. Read file contents and extract text
    contents = await file.read()
    text = ""
    
    if file.filename.endswith(".pdf"):
        try:
            pdf_file = io.BytesIO(contents)
            reader = pypdf.PdfReader(pdf_file)
            for page in reader.pages:
                text_page = page.extract_text()
                if text_page:
                    text += text_page + "\n"
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Error parsing PDF file: {str(e)}")
    else:
        try:
            text = contents.decode("utf-8")
        except Exception as e:
            try:
                text = contents.decode("latin-1")
            except Exception:
                raise HTTPException(status_code=400, detail="Uploaded file is not a valid text or PDF file.")
                
    if not text.strip():
        raise HTTPException(status_code=400, detail="Document contains no readable text content.")
        
    # 2. Delete any existing representations of this topic to override
    db.query(Representation).filter(Representation.topic == normalized_name).delete()
    db.commit()
    
    # 3. Generate representations using the semantic parser agent
    generated = content_intelligence.get_representations(normalized_name, text)
    
    db_reprs = []
    for repr_type, metadata in generated["representations"].items():
        db_repr = Representation(
            topic=normalized_name,
            representation_type=repr_type,
            visual_density=metadata["visual_density"],
            interactivity=metadata["interactivity"],
            cognitive_load=metadata["cognitive_load"],
            difficulty=metadata["difficulty"],
            content_data=metadata["data"]
        )
        db.add(db_repr)
        db_reprs.append(db_repr)
        
    db.commit()
    for r in db_reprs:
        db.refresh(r)
        
    # 4. Load or initialize knowledge state
    ks = db.query(KnowledgeState).filter(
        KnowledgeState.user_id == current_user.id,
        KnowledgeState.topic == normalized_name
    ).first()
    
    if not ks:
        ks = KnowledgeState(
            user_id=current_user.id,
            topic=normalized_name,
            mastery_score=0.15,
            retention_score=1.0,
            confidence_score=0.5
        )
        db.add(ks)
        db.commit()
        db.refresh(ks)
        
    # Format representations output
    result_reprs = []
    for r in db_reprs:
        result_reprs.append({
            "id": r.id,
            "topic": r.topic,
            "representation_type": r.representation_type,
            "visual_density": r.visual_density,
            "interactivity": r.interactivity,
            "cognitive_load": r.cognitive_load,
            "difficulty": r.difficulty,
            "content_data": r.content_data
        })
        
    return {
        "topic": normalized_name,
        "title": generated.get("title", topic_name.title()),
        "description": generated.get("description", ""),
        "representations": result_reprs,
        "knowledge_state": {
            "mastery_score": ks.mastery_score,
            "retention_score": ks.retention_score,
            "confidence_score": ks.confidence_score
        }
    }
