from sqlalchemy import Column, Integer, String, Text, Date, Time
from database import Base

class Interaction(Base):
    __tablename__ = "hcp_interactions"

    id = Column(Integer, primary_key=True, index=True)
    hcp_name = Column(String(255), nullable=True)
    interaction_type = Column(String(100), nullable=True, default="Meeting")
    date = Column(String(50), nullable=True)
    time = Column(String(50), nullable=True)
    attendees = Column(Text, nullable=True)
    topics_discussed = Column(Text, nullable=True)
    materials_shared = Column(Text, nullable=True)
    samples_distributed = Column(Text, nullable=True)
    sentiment = Column(String(50), nullable=True, default="Neutral")
    outcomes = Column(Text, nullable=True)
    followup_actions = Column(Text, nullable=True)