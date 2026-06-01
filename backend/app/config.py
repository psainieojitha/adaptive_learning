import os

# Simple local .env file loader
if os.path.exists(".env"):
    with open(".env", "r", encoding="utf-8") as f:
        for line in f:
            stripped = line.strip()
            if stripped and not stripped.startswith("#") and "=" in stripped:
                key, val = stripped.split("=", 1)
                os.environ[key.strip()] = val.strip()

class Settings:
    PROJECT_NAME: str = "Adaptive Pedagogical Intelligence System"
    API_V1_STR: str = "/api"
    
    # JWT & Auth
    SECRET_KEY: str = os.getenv("SECRET_KEY", "super-secret-adaptive-pedagogical-key-10293847")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # Database
    # Default to sqlite relative to backend directory, but accept Postgres from environment variables
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./pedagogy.db")
    
    # ML Paths
    DATASET_PATH: str = os.getenv("DATASET_PATH", "student_learning_dataset_improved.csv")
    MODELS_DIR: str = os.getenv("MODELS_DIR", "./models")

settings = Settings()

# Ensure models directory exists
os.makedirs(settings.MODELS_DIR, exist_ok=True)
