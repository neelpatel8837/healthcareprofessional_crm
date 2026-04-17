from pydantic import BaseModel
from typing import Optional

class InteractionSchema(BaseModel):
    id: Optional[int] = None
    hcp_name: Optional[str] = None
    interaction_type: Optional[str] = "Meeting"
    date: Optional[str] = None
    time: Optional[str] = None
    attendees: Optional[str] = None
    topics_discussed: Optional[str] = None
    materials_shared: Optional[str] = None
    samples_distributed: Optional[str] = None
    sentiment: Optional[str] = "Neutral"
    outcomes: Optional[str] = None
    followup_actions: Optional[str] = None

    class Config:
        from_attributes = True

class ChatRequest(BaseModel):
    message: str
    current_form_state: Optional[InteractionSchema] = None

class ChatResponse(BaseModel):
    reply: str
    updated_fields: Optional[dict] = None
    tool_used: Optional[str] = None