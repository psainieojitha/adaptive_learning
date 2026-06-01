from typing import List, Dict
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db import get_db, LearnerProfile
from app.routes.auth import get_current_user, User
from pydantic import BaseModel

router = APIRouter(prefix="/onboarding", tags=["onboarding"])

# Question schemas
class Question(BaseModel):
    id: int
    dimension: str # active_reflective, sensing_intuitive, visual_verbal, sequential_global
    text: str
    options: List[Dict[str, str]] # [{'value': 'A', 'text': 'Option A'}, ...]

class AnswerSubmit(BaseModel):
    question_id: int
    selected_option: str # 'A' or 'B'

class QuestionnaireSubmission(BaseModel):
    answers: List[AnswerSubmit]

ONBOARDING_QUESTIONS = [
    # Active vs Reflective
    {
        "id": 1,
        "dimension": "active_reflective",
        "text": "When learning a new software tool, I prefer to:",
        "options": [
            {"value": "A", "text": "Start clicking around and trying features immediately", "score": {"active": 1.0, "reflective": 0.0}},
            {"value": "B", "text": "Read the documentation or watch a quick tutorial first", "score": {"active": 0.0, "reflective": 1.0}}
        ]
    },
    {
        "id": 2,
        "dimension": "active_reflective",
        "text": "In group projects, I usually like to:",
        "options": [
            {"value": "A", "text": "Brainstorm aloud and discuss ideas in meetings", "score": {"active": 1.0, "reflective": 0.0}},
            {"value": "B", "text": "Work independently and write thoughts down to share later", "score": {"active": 0.0, "reflective": 1.0}}
        ]
    },
    # Visual vs Verbal
    {
        "id": 3,
        "dimension": "visual_verbal",
        "text": "When learning complex algorithms, I find it easiest to understand when I see:",
        "options": [
            {"value": "A", "text": "A flowchart, diagram, or graph mapping the states", "score": {"visual": 1.0, "verbal": 0.0}},
            {"value": "B", "text": "A detailed written text or code documentation explaining it step-by-step", "score": {"visual": 0.0, "verbal": 1.0}}
        ]
    },
    {
        "id": 4,
        "dimension": "visual_verbal",
        "text": "If I am asking for directions in an unfamiliar place, I prefer:",
        "options": [
            {"value": "A", "text": "A sketched map pointing out landmarks", "score": {"visual": 1.0, "verbal": 0.0}},
            {"value": "B", "text": "Written or spoken turn-by-turn directions", "score": {"visual": 0.0, "verbal": 1.0}}
        ]
    },
    # Sensing vs Intuitive
    {
        "id": 5,
        "dimension": "sensing_intuitive",
        "text": "In class, I prefer content that deals with:",
        "options": [
            {"value": "A", "text": "Facts, real-world data, and practical experiments", "score": {"sensing": 1.0, "intuitive": 0.0}},
            {"value": "B", "text": "Abstract theories, mathematical formulations, and speculative ideas", "score": {"sensing": 0.0, "intuitive": 1.0}}
        ]
    },
    {
        "id": 6,
        "dimension": "sensing_intuitive",
        "text": "If I had to learn a skill, I would rather:",
        "options": [
            {"value": "A", "text": "Master a proven method that works reliably", "score": {"sensing": 1.0, "intuitive": 0.0}},
            {"value": "B", "text": "Try to discover a new, creative shortcut on my own", "score": {"sensing": 0.0, "intuitive": 1.0}}
        ]
    },
    # Sequential vs Global
    {
        "id": 7,
        "dimension": "sequential_global",
        "text": "When studying a textbook chapter, I usually:",
        "options": [
            {"value": "A", "text": "Read page-by-page in chronological order", "score": {"sequential": 1.0, "global": 0.0}},
            {"value": "B", "text": "Skim headings and diagrams to get the big picture first, then read details", "score": {"sequential": 0.0, "global": 1.0}}
        ]
    },
    {
        "id": 8,
        "dimension": "sequential_global",
        "text": "I solve math or logic puzzles by:",
        "options": [
            {"value": "A", "text": "Following a clear, orderly sequence of steps", "score": {"sequential": 1.0, "global": 0.0}},
            {"value": "B", "text": "Staring at the whole puzzle until an intuitive solution suddenly clicks", "score": {"sequential": 0.0, "global": 1.0}}
        ]
    }
]

@router.get("/questions", response_model=List[Question])
def get_questions():
    """Returns the FSLSM questionnaire questions."""
    return [
        Question(
            id=q["id"],
            dimension=q["dimension"],
            text=q["text"],
            options=[{"value": opt["value"], "text": opt["text"]} for opt in q["options"]]
        ) for q in ONBOARDING_QUESTIONS
    ]

@router.post("/submit")
def submit_questionnaire(submission: QuestionnaireSubmission, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    Submits questionnaire answers, calculates initial learning style scores,
    and saves them in the database profile.
    """
    answers_map = {ans.question_id: ans.selected_option for ans in submission.answers}
    
    # Initialize scores
    dims = {
        "active": 0.0, "reflective": 0.0,
        "visual": 0.0, "verbal": 0.0,
        "sensing": 0.0, "intuitive": 0.0,
        "sequential": 0.0, "global": 0.0
    }
    counts = {
        "active_reflective": 0,
        "visual_verbal": 0,
        "sensing_intuitive": 0,
        "sequential_global": 0
    }
    
    # Accumulate scores from selected options
    for q in ONBOARDING_QUESTIONS:
        q_id = q["id"]
        if q_id in answers_map:
            sel_opt = answers_map[q_id]
            dim = q["dimension"]
            counts[dim] += 1
            # Find the option
            for opt in q["options"]:
                if opt["value"] == sel_opt:
                    for key, val in opt["score"].items():
                        dims[key] += val
                        
    # Normalize scores (average per category)
    # Avoid division by zero by setting defaults if unanswered
    profile = db.query(LearnerProfile).filter(LearnerProfile.user_id == current_user.id).first()
    if not profile:
        profile = LearnerProfile(user_id=current_user.id)
        db.add(profile)
        
    profile.active_score = dims["active"] / counts["active_reflective"] if counts["active_reflective"] > 0 else 0.5
    profile.reflective_score = dims["reflective"] / counts["active_reflective"] if counts["active_reflective"] > 0 else 0.5
    profile.visual_score = dims["visual"] / counts["visual_verbal"] if counts["visual_verbal"] > 0 else 0.5
    profile.verbal_score = dims["verbal"] / counts["visual_verbal"] if counts["visual_verbal"] > 0 else 0.5
    profile.sensing_score = dims["sensing"] / counts["sensing_intuitive"] if counts["sensing_intuitive"] > 0 else 0.5
    profile.intuitive_score = dims["intuitive"] / counts["sensing_intuitive"] if counts["sensing_intuitive"] > 0 else 0.5
    profile.sequential_score = dims["sequential"] / counts["sequential_global"] if counts["sequential_global"] > 0 else 0.5
    profile.global_score = dims["global"] / counts["sequential_global"] if counts["sequential_global"] > 0 else 0.5
    
    db.commit()
    db.refresh(profile)
    
    return {
        "status": "success",
        "message": "Questionnaire processed successfully",
        "profile": {
            "active": profile.active_score,
            "reflective": profile.reflective_score,
            "visual": profile.visual_score,
            "verbal": profile.verbal_score,
            "sensing": profile.sensing_score,
            "intuitive": profile.intuitive_score,
            "sequential": profile.sequential_score,
            "global": profile.global_score
        }
    }
