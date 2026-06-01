import os
import sys
import unittest
import numpy as np

# Adjust system path to import from app
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.ml.knowledge_tracing import BayesianKnowledgeTracing, ForgettingCurveModel
from app.ml.bandit_engine import LinUCBBandit
from app.ml.fslsm_engine import FSLSMEngine

class TestMLEngines(unittest.TestCase):
    
    def setUp(self):
        self.bkt = BayesianKnowledgeTracing()
        self.forgetting = ForgettingCurveModel()
        self.bandit = LinUCBBandit(alpha=1.5, d=11)
        self.fslsm = FSLSMEngine()

    def test_bkt_updates(self):
        """Verify BKT updates mastery scores logically."""
        initial_mastery = 0.20
        
        # A correct answer should increase mastery
        correct_mastery = self.bkt.update_mastery(initial_mastery, is_correct=True)
        self.assertGreater(correct_mastery, initial_mastery)
        
        # An incorrect answer should decrease or hold back mastery compared to correct
        incorrect_mastery = self.bkt.update_mastery(initial_mastery, is_correct=False)
        self.assertLess(incorrect_mastery, correct_mastery)

    def test_forgetting_curve(self):
        """Verify memory retention decays over time."""
        import datetime
        
        mastery = 0.8
        reviews = 1
        
        now = datetime.datetime.utcnow()
        last_study = now - datetime.timedelta(hours=2) # 2 hours ago
        last_study_long = now - datetime.timedelta(hours=48) # 48 hours ago
        
        retention_2h = self.forgetting.calculate_retention(last_study, now, mastery, reviews)
        retention_48h = self.forgetting.calculate_retention(last_study_long, now, mastery, reviews)
        
        # Retention should decay as time progresses
        self.assertLess(retention_48h, retention_2h)
        self.assertTrue(0.0 <= retention_2h <= 1.0)
        self.assertTrue(0.0 <= retention_48h <= 1.0)

    def test_bandit_context_vector(self):
        """Verify context vector construction shape."""
        # Simple mock objects for test
        class MockProfile:
            active_score = 0.8
            reflective_score = 0.2
            sensing_score = 0.7
            intuitive_score = 0.3
            visual_score = 0.9
            verbal_score = 0.1
            sequential_score = 0.6
            global_score = 0.4

        class MockKS:
            mastery_score = 0.75
            retention_score = 0.85

        context = self.bandit.get_context_vector(MockProfile(), MockKS())
        # Should be 11 dimensions (8 style dimensions + 2 knowledge state variables + 1 intercept)
        self.assertEqual(len(context), 11)
        self.assertEqual(context[-1], 1.0) # check intercept is 1.0

    def test_fslsm_predictions(self):
        """Verify FSLSM predictor yields probabilities between 0 and 1."""
        # Check if model is trained. If not, load it or skip assert on actual predictions
        trained = self.fslsm.load_models()
        
        mock_telemetry = {
            "interaction_count": 50,
            "reflection_time_avg": 20.0,
            "time_visual_content": 60.0,
            "time_text_content": 30.0,
            "quiz_score_visual": 85.0,
            "quiz_score_text": 70.0,
            "content_revisit_rate": 0.4,
            "avg_session_length": 45.0,
            "navigation_jump_count": 8,
            "visual_text_ratio": 2.0,
            "theory_practice_ratio": 1.2
        }
        
        predictions = self.fslsm.predict(mock_telemetry)
        
        expected_keys = ["active", "reflective", "visual", "verbal", "sensing", "intuitive", "sequential", "global"]
        for key in expected_keys:
            self.assertIn(key, predictions)
            self.assertTrue(0.0 <= predictions[key] <= 1.0)

if __name__ == "__main__":
    unittest.main()
