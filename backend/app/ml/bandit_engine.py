import numpy as np
import json
from sqlalchemy.orm import Session
from app.db import BanditParameter

class LinUCBBandit:
    def __init__(self, alpha=1.5, d=11):
        """
        LinUCB Contextual Bandit.
        - alpha: Constant exploring parameter (higher alpha = more exploration)
        - d: Dimension of context vector (8 FSLSM dimensions + mastery + retention + intercept)
        """
        self.alpha = alpha
        self.d = d
        self.arms = ["Simulation", "Visual", "Article", "Exercise", "Recall", "MindMap"]
        
    def _get_or_create_arm_params(self, db: Session, arm_name: str):
        """Retrieves bandit parameters from the database, or initializes them if missing."""
        param = db.query(BanditParameter).filter(BanditParameter.arm_name == arm_name).first()
        if not param:
            # Initialize A as identity matrix and b as zero vector
            A_init = np.eye(self.d).tolist()
            b_init = np.zeros(self.d).tolist()
            
            param = BanditParameter(
                arm_name=arm_name,
                matrix_A=A_init,
                vector_b=b_init
            )
            db.add(param)
            db.commit()
            db.refresh(param)
        return param

    def get_context_vector(self, profile, knowledge_state) -> np.ndarray:
        """
        Constructs a 11-dimensional context vector from:
        - Learner Profile (8 scores)
        - Knowledge State (mastery_score, retention_score)
        - Intercept (1.0)
        """
        if not profile:
            # Default profiles
            profile_vals = [0.5] * 8
        else:
            profile_vals = [
                profile.active_score,
                profile.reflective_score,
                profile.sensing_score,
                profile.intuitive_score,
                profile.visual_score,
                profile.verbal_score,
                profile.sequential_score,
                profile.global_score
            ]
            
        if not knowledge_state:
            ks_vals = [0.1, 0.1]
        else:
            ks_vals = [
                knowledge_state.mastery_score,
                knowledge_state.retention_score
            ]
            
        # Combine and append constant intercept
        context = profile_vals + ks_vals + [1.0]
        return np.array(context)

    def recommend(self, db: Session, profile, knowledge_state) -> tuple:
        """
        Recommends the best representation (arm) using LinUCB decision policy.
        Returns: (recommended_arm_name, predicted_rewards_dict, confidence_scores_dict)
        """
        x_t = self.get_context_vector(profile, knowledge_state)
        
        best_p = -1.0
        best_arm = self.arms[0]
        
        predicted_rewards = {}
        confidence_scores = {}
        
        for arm in self.arms:
            param = self._get_or_create_arm_params(db, arm)
            A = np.array(param.matrix_A)
            b = np.array(param.vector_b).reshape(-1, 1)
            
            # LinUCB computation
            # theta_a = A_a^(-1) * b_a
            A_inv = np.linalg.inv(A)
            theta = np.dot(A_inv, b)
            
            # expected_reward = theta^T * x_t
            expected_reward = float(np.dot(theta.T, x_t)[0])
            
            # standard_deviation = sqrt(x_t^T * A_a^(-1) * x_t)
            uncertainty = float(np.sqrt(np.dot(np.dot(x_t.T, A_inv), x_t)))
            
            # p_t_a = theta^T * x_t + alpha * std
            p_t_a = expected_reward + self.alpha * uncertainty
            
            predicted_rewards[arm] = expected_reward
            # Normalize confidence bound into 0-1 range for visual displays
            confidence_scores[arm] = p_t_a
            
            if p_t_a > best_p:
                best_p = p_t_a
                best_arm = arm
                
        return best_arm, predicted_rewards, confidence_scores

    def update(self, db: Session, profile, knowledge_state, chosen_arm: str, reward: float):
        """
        Updates LinUCB parameters based on the feedback reward received.
        chosen_arm: Name of representation chosen (e.g. Simulation)
        reward: Float reward value in [0, 1]
        """
        if chosen_arm not in self.arms:
            raise ValueError(f"Invalid arm name: {chosen_arm}")
            
        x_t = self.get_context_vector(profile, knowledge_state).reshape(-1, 1)
        param = self._get_or_create_arm_params(db, chosen_arm)
        
        A = np.array(param.matrix_A)
        b = np.array(param.vector_b).reshape(-1, 1)
        
        # LinUCB update formulas
        # A_a = A_a + x_t * x_t^T
        new_A = A + np.dot(x_t, x_t.T)
        # b_a = b_a + r * x_t
        new_b = b + reward * x_t
        
        param.matrix_A = new_A.tolist()
        param.vector_b = new_b.flatten().tolist()
        
        db.add(param)
        db.commit()
        db.refresh(param)

bandit_engine = LinUCBBandit()
