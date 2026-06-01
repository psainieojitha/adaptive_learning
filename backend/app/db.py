import datetime
from sqlalchemy import create_engine, Column, Integer, Float, String, ForeignKey, DateTime, Text, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from app.config import settings

# Database URLs starting with "postgres://" must be replaced with "postgresql://" (SQLAlchemy 1.4+ compatibility)
db_url = settings.DATABASE_URL
if db_url.startswith("postgres://"):
    db_url = db_url.replace("postgres://", "postgresql://", 1)

# SQLAlchemy engine setup
# SQLite needs connect_args={"check_same_thread": False} to be accessed across threads/requests
connect_args = {}
if db_url.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(db_url, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(50), default="learner") # learner, admin
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    # Relationships
    profile = relationship("LearnerProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    knowledge_states = relationship("KnowledgeState", back_populates="user", cascade="all, delete-orphan")
    interactions = relationship("Interaction", back_populates="user", cascade="all, delete-orphan")
    recommendation_logs = relationship("RecommendationLog", back_populates="user", cascade="all, delete-orphan")

class LearnerProfile(Base):
    __tablename__ = "learner_profiles"
    
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    visual_score = Column(Float, default=0.5)
    verbal_score = Column(Float, default=0.5)
    active_score = Column(Float, default=0.5)
    reflective_score = Column(Float, default=0.5)
    sequential_score = Column(Float, default=0.5)
    global_score = Column(Float, default=0.5)
    sensing_score = Column(Float, default=0.5)
    intuitive_score = Column(Float, default=0.5)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="profile")

class KnowledgeState(Base):
    __tablename__ = "knowledge_states"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    topic = Column(String(100), nullable=False, index=True)
    mastery_score = Column(Float, default=0.1) # BKT estimated probability of mastery (0.0 to 1.0)
    retention_score = Column(Float, default=0.1) # Forgetting curve retention probability (0.0 to 1.0)
    confidence_score = Column(Float, default=0.5) # Self-reported confidence (0.0 to 1.0)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="knowledge_states")

class Representation(Base):
    __tablename__ = "representations"
    
    id = Column(Integer, primary_key=True, index=True)
    topic = Column(String(100), nullable=False, index=True)
    representation_type = Column(String(100), nullable=False) # Simulation, Visual, Article, Exercise, Recall, MindMap
    visual_density = Column(Float, default=0.5)
    interactivity = Column(Float, default=0.5)
    cognitive_load = Column(Float, default=0.5)
    difficulty = Column(Float, default=0.5)
    content_data = Column(JSON, nullable=False) # Holds raw representation text, simulation code, mindmap specs, etc.
    
    # Relationships
    interactions = relationship("Interaction", back_populates="representation", cascade="all, delete-orphan")

class Interaction(Base):
    __tablename__ = "interactions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    representation_id = Column(Integer, ForeignKey("representations.id", ondelete="CASCADE"), nullable=False)
    
    # Telemetry and outcomes
    time_spent = Column(Float, default=0.0) # in seconds
    quiz_score = Column(Float, nullable=True) # 0.0 to 1.0 or percent
    feedback_score = Column(Float, nullable=True) # 0.0 to 1.0 (satisfaction)
    confidence_before = Column(Float, nullable=True) # 0.0 to 1.0
    confidence_after = Column(Float, nullable=True) # 0.0 to 1.0
    retention_score = Column(Float, default=0.0) # computed or assessed
    
    # Telemetry behavior
    navigation_jump_count = Column(Integer, default=0)
    interaction_count = Column(Integer, default=0)
    reflection_time = Column(Float, default=0.0) # total idle/thinking time in secs
    content_revisit_rate = Column(Float, default=0.0)
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="interactions")
    representation = relationship("Representation", back_populates="interactions")

class RecommendationLog(Base):
    __tablename__ = "recommendation_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    recommended_representation = Column(String(100), nullable=False)
    predicted_reward = Column(Float, default=0.0)
    actual_reward = Column(Float, nullable=True)
    algorithm_used = Column(String(50), default="LinUCB")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="recommendation_logs")

class BanditParameter(Base):
    __tablename__ = "bandit_parameters"
    
    arm_name = Column(String(100), primary_key=True) # Simulation, Visual, Article, etc.
    matrix_A = Column(JSON, nullable=False) # Represents identity-like matrix A (LinUCB)
    vector_b = Column(JSON, nullable=False) # Represents vector b (LinUCB)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

def init_db():
    Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
