from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from database import engine, get_db, Base
from models.interaction import Interaction
from schemas import ChatRequest, ChatResponse, InteractionSchema
from agent.graph import run_agent
import json

Base.metadata.create_all(bind=engine)

app = FastAPI(title="HCP CRM API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"status": "HCP CRM API is running"}

@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest, db: Session = Depends(get_db)):
    try:
        result = run_agent(request.message)
        return ChatResponse(
            reply=result.get("reply", ""),
            updated_fields=result.get("updated_fields", {}),
            tool_used=result.get("tool_used", "")
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/interactions", response_model=InteractionSchema)
def save_interaction(data: InteractionSchema, db: Session = Depends(get_db)):
    try:
        interaction = Interaction(
            hcp_name=data.hcp_name,
            interaction_type=data.interaction_type,
            date=data.date,
            time=data.time,
            attendees=data.attendees,
            topics_discussed=data.topics_discussed,
            materials_shared=data.materials_shared,
            samples_distributed=data.samples_distributed,
            sentiment=data.sentiment,
            outcomes=data.outcomes,
            followup_actions=data.followup_actions
        )
        db.add(interaction)
        db.commit()
        db.refresh(interaction)
        return interaction
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/interactions")
def get_interactions(db: Session = Depends(get_db)):
    interactions = db.query(Interaction).all()
    return interactions

@app.get("/interactions/{interaction_id}")
def get_interaction(interaction_id: int, db: Session = Depends(get_db)):
    interaction = db.query(Interaction).filter(
        Interaction.id == interaction_id
    ).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return interaction

@app.put("/interactions/{interaction_id}")
def update_interaction(
    interaction_id: int,
    data: InteractionSchema,
    db: Session = Depends(get_db)
):
    interaction = db.query(Interaction).filter(
        Interaction.id == interaction_id
    ).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")

    update_data = data.dict(exclude_unset=True)
    for field, value in update_data.items():
        if value is not None:
            setattr(interaction, field, value)

    db.commit()
    db.refresh(interaction)
    return interaction