from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db import get_db, LearnerProfile, KnowledgeState, RecommendationLog
from app.routes.auth import get_current_user, User
from app.ml.bandit_engine import bandit_engine

router = APIRouter(prefix="/recommendations", tags=["recommendations"])

@router.get("")
def get_recommendations(topic: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    Evaluates current learner profile + topic state, runs the LinUCB Contextual Bandit,
    logs the prediction, and returns a prioritized list of representation recommendations.
    """
    normalized_topic = topic.strip().lower()
    
    # 1. Retrieve profile and topic knowledge state
    profile = db.query(LearnerProfile).filter(LearnerProfile.user_id == current_user.id).first()
    ks = db.query(KnowledgeState).filter(
        KnowledgeState.user_id == current_user.id,
        KnowledgeState.topic == normalized_topic
    ).first()
    
    # 2. Run bandit algorithm
    chosen_arm, predicted_rewards, confidence_scores = bandit_engine.recommend(
        db=db,
        profile=profile,
        knowledge_state=ks
    )
    
    # 3. Save recommendation decision to log
    # For LinUCB, we predict the expected reward (payoff)
    predicted_reward = predicted_rewards.get(chosen_arm, 0.5)
    rec_log = RecommendationLog(
        user_id=current_user.id,
        recommended_representation=chosen_arm,
        predicted_reward=predicted_reward,
        algorithm_used="LinUCB"
    )
    db.add(rec_log)
    db.commit()
    
    # 4. Structure output list and normalize confidence bounds into a visual "effectiveness percentage"
    recommendations_list = []
    
    # Simple normalization helper (scales predictions into percentage-like indicators)
    max_p = max(confidence_scores.values()) if confidence_scores else 1.0
    min_p = min(confidence_scores.values()) if confidence_scores else 0.0
    range_p = max_p - min_p if max_p != min_p else 1.0
    
    # Define educational description details for each method type
    repr_descriptions = {
        "Simulation": "Active exploration via interactive parameters, Slow Start visualizations, and step-by-step state changes.",
        "Visual": "High visual-density charts, flow graphs, and structured diagrams mapping core operations.",
        "Article": "Detailed conceptual articles, theoretical deep-dives, and code syntax references.",
        "Exercise": "Problem solving challenges, interactive multiple-choice checkpoints, and guided feedback.",
        "Recall": "Flashcard-based active recall prompts targeting long-term memory retrieval.",
        "MindMap": "Concept dependency maps tracing hierarchies, definitions, and relationships."
    }
    
    for arm in bandit_engine.arms:
        # Scale UCB score to a visual percentage (e.g. 70% to 98% range for premium feel)
        raw_score = confidence_scores[arm]
        scaled_effectiveness = int(75 + 23 * (raw_score - min_p) / range_p) if range_p > 0 else 85
        
        recommendations_list.append({
            "representation_type": arm,
            "predicted_reward": round(predicted_rewards[arm], 3),
            "ucb_score": round(raw_score, 3),
            "effectiveness_percentage": scaled_effectiveness,
            "description": repr_descriptions.get(arm, ""),
            "is_top_recommendation": arm == chosen_arm
        })
        
    # Sort by effectiveness (UCB score) descending
    recommendations_list.sort(key=lambda x: x["ucb_score"], reverse=True)
    
    return {
        "topic": normalized_topic,
        "recommended_representation": chosen_arm,
        "recommendations": recommendations_list
    }
