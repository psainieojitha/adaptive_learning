import math
import datetime

class BayesianKnowledgeTracing:
    def __init__(self, p_l0=0.15, p_t=0.20, p_s=0.10, p_g=0.20):
        """
        BKT Parameters:
        - p_l0: Initial probability that the user knows the skill/concept
        - p_t: Probability of transitioning from unmastered to mastered state after practice
        - p_s: Probability of slipping (getting it wrong despite knowing it)
        - p_g: Probability of guessing (getting it right without knowing it)
        """
        self.p_l0 = p_l0
        self.p_t = p_t
        self.p_s = p_s
        self.p_g = p_g

    def update_mastery(self, current_mastery: float, is_correct: bool) -> float:
        """
        Updates the mastery probability based on whether the student answered correctly.
        """
        # Step 1: Compute posterior probability of knowing, given performance
        if is_correct:
            p_known_given_perf = (current_mastery * (1.0 - self.p_s)) / (
                current_mastery * (1.0 - self.p_s) + (1.0 - current_mastery) * self.p_g
            )
        else:
            p_known_given_perf = (current_mastery * self.p_s) / (
                current_mastery * self.p_s + (1.0 - current_mastery) * (1.0 - self.p_g)
            )
            
        # Step 2: Account for learning transition
        new_mastery = p_known_given_perf + (1.0 - p_known_given_perf) * self.p_t
        
        # Clip to maintain numerical stability
        return float(max(0.01, min(0.99, new_mastery)))

class ForgettingCurveModel:
    def __init__(self, base_half_life_hours=24.0):
        """
        Ebbinghaus Forgetting Curve: R = exp(-t / S)
        Where:
        - R is the probability of retention
        - t is the time elapsed in hours since last review/study
        - S is the memory strength (retention stability in hours)
        """
        self.base_half_life_hours = base_half_life_hours

    def calculate_strength(self, mastery: float, reviews_count: int = 0) -> float:
        """
        Calculates memory strength S based on mastery probability and review frequency.
        Mastery ranges from 0 to 1. Reviews count is >= 0.
        """
        # Memory strength increases exponentially with mastery and linearly with reviews
        # If mastery is 0.1, S is low. If mastery is 0.99, S is high.
        multiplier = math.exp(3.0 * mastery) # exp(0.3) = 1.35 to exp(2.97) = 19.5
        strength = self.base_half_life_hours * multiplier * (1.0 + 0.5 * reviews_count)
        return float(strength)

    def calculate_retention(self, last_study_time: datetime.datetime, current_time: datetime.datetime, mastery: float, reviews_count: int = 0) -> float:
        """
        Calculates the probability of retention based on elapsed hours.
        """
        delta = current_time - last_study_time
        elapsed_hours = delta.total_seconds() / 3600.0
        
        strength = self.calculate_strength(mastery, reviews_count)
        
        # Avoid division by zero
        if strength <= 0:
            return 0.0
            
        # R = exp(-t / S)
        retention = math.exp(-elapsed_hours / strength)
        return float(max(0.01, min(1.0, retention)))

bkt_model = BayesianKnowledgeTracing()
forgetting_model = ForgettingCurveModel()
