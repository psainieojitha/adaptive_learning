import os
import pickle
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
from app.config import settings

class FSLSMEngine:
    def __init__(self, models_dir=settings.MODELS_DIR):
        self.models_dir = models_dir
        self.feature_cols = [
            "interaction_count", "reflection_time_avg", "time_visual_content",
            "time_text_content", "quiz_score_visual", "quiz_score_text",
            "content_revisit_rate", "avg_session_length", "navigation_jump_count",
            "visual_text_ratio", "theory_practice_ratio"
        ]
        self.targets = {
            "ActiveReflective": {"Active": 1, "Reflective": 0},
            "SensingIntuitive": {"Sensing": 1, "Intuitive": 0},
            "VisualVerbal": {"Visual": 1, "Verbal": 0},
            "SequentialGlobal": {"Sequential": 1, "Global": 0}
        }
        self.models = {}
        self.is_trained = False
        
    def load_models(self):
        """Loads serialized models from disk. Returns True if successful, False otherwise."""
        try:
            loaded_all = True
            for target_name in self.targets.keys():
                model_path = os.path.join(self.models_dir, f"fslsm_{target_name}.pkl")
                if os.path.exists(model_path):
                    with open(model_path, "rb") as f:
                        self.models[target_name] = pickle.load(f)
                else:
                    loaded_all = False
            self.is_trained = loaded_all
            return loaded_all
        except Exception as e:
            print(f"Error loading FSLSM models: {e}")
            self.is_trained = False
            return False
            
    def train(self, dataset_path=settings.DATASET_PATH):
        """Trains models on the student dataset and serializes them to disk."""
        if not os.path.exists(dataset_path):
            # Fallback path check if run from different dir
            parent_fallback = os.path.join("..", dataset_path)
            if os.path.exists(parent_fallback):
                dataset_path = parent_fallback
            else:
                raise FileNotFoundError(f"Dataset not found at {dataset_path} or {parent_fallback}")
                
        print(f"Loading student learning dataset from: {dataset_path}")
        df = pd.read_csv(dataset_path)
        
        # Preprocessing: drop invalid values if any, and convert strings to integers for target columns
        X = df[self.feature_cols].copy()
        
        # Fill inf or nan values
        X = X.replace([np.inf, -np.inf], np.nan)
        X = X.fillna(X.median())
        
        os.makedirs(self.models_dir, exist_ok=True)
        
        results = {}
        for target, mapping in self.targets.items():
            print(f"\nTraining model for FSLSM Dimension: {target}...")
            # Convert target columns to binary numbers
            y = df[target].map(mapping)
            
            # Drop NaN rows in target if any
            valid_idx = y.notna()
            X_valid = X[valid_idx]
            y_valid = y[valid_idx]
            
            # Split: 70% Train, 15% Validation, 15% Test
            X_train, X_temp, y_train, y_temp = train_test_split(
                X_valid, y_valid, test_size=0.30, random_state=42, stratify=y_valid
            )
            X_val, X_test, y_val, y_test = train_test_split(
                X_temp, y_temp, test_size=0.50, random_state=42, stratify=y_temp
            )
            
            # Train Random Forest Classifier
            model = RandomForestClassifier(n_estimators=100, random_state=42, max_depth=8)
            model.fit(X_train, y_train)
            
            # Validate
            y_val_pred = model.predict(X_val)
            val_acc = accuracy_score(y_val, y_val_pred)
            
            # Test
            y_test_pred = model.predict(X_test)
            test_acc = accuracy_score(y_test, y_test_pred)
            
            print(f"Validation Accuracy: {val_acc:.4f} | Test Accuracy: {test_acc:.4f}")
            print(classification_report(y_test, y_test_pred, target_names=list(mapping.keys())))
            
            # Save model
            model_path = os.path.join(self.models_dir, f"fslsm_{target}.pkl")
            with open(model_path, "wb") as f:
                pickle.dump(model, f)
                
            self.models[target] = model
            results[target] = {"val_accuracy": val_acc, "test_accuracy": test_acc}
            
        self.is_trained = True
        print("\nAll FSLSM Multi-Output Models trained successfully.")
        return results

    def predict(self, telemetry: dict) -> dict:
        """
        Predict learning style probability scores based on student learning telemetry.
        telemetry parameter format:
        {
            "interaction_count": int,
            "reflection_time_avg": float,
            "time_visual_content": float,
            "time_text_content": float,
            "quiz_score_visual": float,
            "quiz_score_text": float,
            "content_revisit_rate": float,
            "avg_session_length": float,
            "navigation_jump_count": int,
            "visual_text_ratio": float,
            "theory_practice_ratio": float
        }
        Returns probability dictionary. Example:
        {
            "visual": 0.74, "verbal": 0.26,
            "active": 0.60, "reflective": 0.40,
            ...
        }
        """
        # Ensure models are loaded
        if not self.is_trained:
            success = self.load_models()
            if not success:
                # If models are missing, return uniform priors
                return {
                    "visual": 0.5, "verbal": 0.5,
                    "active": 0.5, "reflective": 0.5,
                    "sensing": 0.5, "intuitive": 0.5,
                    "sequential": 0.5, "global": 0.5
                }
                
        # Prepare feature vector
        features = []
        for col in self.feature_cols:
            val = telemetry.get(col, 0.0)
            features.append(val)
            
        features_arr = np.array([features])
        
        # Predict probabilities
        predictions = {}
        
        # Active vs Reflective
        prob_active = self.models["ActiveReflective"].predict_proba(features_arr)[0][1]
        predictions["active"] = float(prob_active)
        predictions["reflective"] = float(1.0 - prob_active)
        
        # Sensing vs Intuitive
        prob_sensing = self.models["SensingIntuitive"].predict_proba(features_arr)[0][1]
        predictions["sensing"] = float(prob_sensing)
        predictions["intuitive"] = float(1.0 - prob_sensing)
        
        # Visual vs Verbal
        prob_visual = self.models["VisualVerbal"].predict_proba(features_arr)[0][1]
        predictions["visual"] = float(prob_visual)
        predictions["verbal"] = float(1.0 - prob_visual)
        
        # Sequential vs Global
        prob_seq = self.models["SequentialGlobal"].predict_proba(features_arr)[0][1]
        predictions["sequential"] = float(prob_seq)
        predictions["global"] = float(1.0 - prob_seq)
        
        return predictions

if __name__ == "__main__":
    # If run directly, train the models
    engine = FSLSMEngine(models_dir="./models")
    engine.train(dataset_path="../../student_learning_dataset_improved.csv")
