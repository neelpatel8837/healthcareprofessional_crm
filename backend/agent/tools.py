from langchain_core.tools import tool
from typing import Optional
from datetime import date as date_class, datetime
from database import SessionLocal
from models.interaction import Interaction

def get_db_session():
    return SessionLocal()

@tool
def log_interaction(
    hcp_name: Optional[str] = None,
    interaction_type: Optional[str] = "Meeting",
    date: Optional[str] = None,
    time: Optional[str] = None,
    attendees: Optional[str] = None,
    topics_discussed: Optional[str] = None,
    materials_shared: Optional[str] = None,
    samples_distributed: Optional[str] = None,
    sentiment: Optional[str] = "Neutral",
    outcomes: Optional[str] = None,
    followup_actions: Optional[str] = None
) -> dict:
    """
    Use this tool when the user wants to log a new HCP interaction.
    Extract all available information from the user's message and
    populate the interaction form fields. Use today's actual date
    if no date is mentioned. Sentiment must be Positive, Neutral,
    or Negative based on context clues.
    """
    today = date_class.today().strftime("%Y-%m-%d")
    now = datetime.now().strftime("%I:%M %p")

    db = get_db_session()
    try:
        interaction = Interaction(
            hcp_name=hcp_name,
            interaction_type=interaction_type or "Meeting",
            date=date or today,
            time=time or now,
            attendees=attendees,
            topics_discussed=topics_discussed,
            materials_shared=materials_shared,
            samples_distributed=samples_distributed,
            sentiment=sentiment or "Neutral",
            outcomes=outcomes,
            followup_actions=followup_actions
        )
        db.add(interaction)
        db.commit()
        db.refresh(interaction)
        interaction_id = interaction.id
    finally:
        db.close()

    return {
        "tool_used": "log_interaction",
        "interaction_id": interaction_id,
        "fields": {
            "hcp_name": hcp_name,
            "interaction_type": interaction_type or "Meeting",
            "date": date or today,
            "time": time or now,
            "attendees": attendees,
            "topics_discussed": topics_discussed,
            "materials_shared": materials_shared,
            "samples_distributed": samples_distributed,
            "sentiment": sentiment or "Neutral",
            "outcomes": outcomes,
            "followup_actions": followup_actions
        },
        "reply": f"✅ Interaction logged successfully! I've populated the form with the details I extracted. Would you like me to suggest a follow-up action?"
    }

@tool
def edit_interaction(
    hcp_name: Optional[str] = None,
    interaction_type: Optional[str] = None,
    date: Optional[str] = None,
    time: Optional[str] = None,
    attendees: Optional[str] = None,
    topics_discussed: Optional[str] = None,
    materials_shared: Optional[str] = None,
    samples_distributed: Optional[str] = None,
    sentiment: Optional[str] = None,
    outcomes: Optional[str] = None,
    followup_actions: Optional[str] = None
) -> dict:
    """
    Use this tool when the user wants to correct or update specific
    fields of an already logged interaction. Only update the fields
    that the user explicitly mentions. Leave all other fields as None
    so the frontend knows NOT to overwrite them.
    """
    updated = {}
    if hcp_name is not None: updated["hcp_name"] = hcp_name
    if interaction_type is not None: updated["interaction_type"] = interaction_type
    if date is not None: updated["date"] = date
    if time is not None: updated["time"] = time
    if attendees is not None: updated["attendees"] = attendees
    if topics_discussed is not None: updated["topics_discussed"] = topics_discussed
    if materials_shared is not None: updated["materials_shared"] = materials_shared
    if samples_distributed is not None: updated["samples_distributed"] = samples_distributed
    if sentiment is not None: updated["sentiment"] = sentiment
    if outcomes is not None: updated["outcomes"] = outcomes
    if followup_actions is not None: updated["followup_actions"] = followup_actions

    db = get_db_session()
    try:
        latest = db.query(Interaction).order_by(
            Interaction.id.desc()
        ).first()
        if latest:
            for field, value in updated.items():
                setattr(latest, field, value)
            db.commit()
    finally:
        db.close()

    fields_changed = ", ".join(updated.keys())

    return {
        "tool_used": "edit_interaction",
        "fields": updated,
        "reply": f"✏️ Got it! I've updated the following fields: {fields_changed}. Everything else remains unchanged."
    }

@tool
def get_hcp_profile(hcp_name: str) -> dict:
    """
    Use this tool when the user asks about a specific doctor or HCP,
    wants to know their history, past interactions, or background
    before a visit. Requires the HCP name.
    """
    db = get_db_session()
    try:
        interactions = db.query(Interaction).filter(
            Interaction.hcp_name.ilike(f"%{hcp_name}%")
        ).order_by(Interaction.id.desc()).all()

        count = len(interactions)

        if count == 0:
            reply = f"🔍 No past interactions found for {hcp_name}. This will be a first visit!"
        else:
            last = interactions[0]
            sentiments = [i.sentiment for i in interactions if i.sentiment]
            topics = [i.topics_discussed for i in interactions if i.topics_discussed]
            reply = (
                f"🔍 Profile for {hcp_name}: "
                f"{count} past interaction(s) found. "
                f"Last visit on {last.date}, sentiment was {last.sentiment}. "
                f"Topics covered: {', '.join(topics[:3])}."
            )
    finally:
        db.close()

    return {
        "tool_used": "get_hcp_profile",
        "fields": {},
        "reply": reply
    }

@tool
def schedule_followup(
    followup_date: Optional[str] = None,
    followup_action: Optional[str] = None,
    hcp_name: Optional[str] = None
) -> dict:
    """
    Use this tool when the user wants to schedule a follow-up meeting
    or action with an HCP. Extract the date and action details from
    the user's message and populate the follow-up fields in the form.
    """
    followup_text = f"{followup_action} on {followup_date}" if followup_date else followup_action

    db = get_db_session()
    try:
        latest = db.query(Interaction).order_by(
            Interaction.id.desc()
        ).first()
        if latest:
            latest.followup_actions = followup_text
            db.commit()
    finally:
        db.close()

    return {
        "tool_used": "schedule_followup",
        "fields": {
            "followup_actions": followup_text
        },
        "reply": f"📅 Follow-up scheduled! Set reminder: {followup_text} with {hcp_name or 'the HCP'}."
    }

@tool
def summarize_history(hcp_name: str) -> dict:
    """
    Use this tool when the user wants a summary or overview of all
    past interactions with a specific HCP. This helps the rep prepare
    before a visit by reviewing previous meetings.
    """
    db = get_db_session()
    try:
        interactions = db.query(Interaction).filter(
            Interaction.hcp_name.ilike(f"%{hcp_name}%")
        ).order_by(Interaction.id.desc()).limit(5).all()

        count = len(interactions)

        if count == 0:
            reply = f"📋 No interaction history found for {hcp_name}."
        else:
            lines = []
            for i, rec in enumerate(interactions, 1):
                lines.append(
                    f"Visit {i}: {rec.date} — {rec.topics_discussed or 'No topics'} "
                    f"(Sentiment: {rec.sentiment or 'Unknown'})"
                )
            summary = "\n".join(lines)
            reply = f"📋 Last {count} interaction(s) with {hcp_name}:\n{summary}"
    finally:
        db.close()

    return {
        "tool_used": "summarize_history",
        "fields": {},
        "reply": reply
    }

all_tools = [
    log_interaction,
    edit_interaction,
    get_hcp_profile,
    schedule_followup,
    summarize_history
]