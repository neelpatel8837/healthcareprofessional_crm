from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, SystemMessage
from typing import TypedDict, Annotated
import operator
import os
from dotenv import load_dotenv
from agent.tools import all_tools

load_dotenv()

class AgentState(TypedDict):
    messages: Annotated[list, operator.add]

llm = ChatGroq(
    model="llama-3.3-70b-versatile",
    api_key=os.getenv("GROQ_API_KEY"),
    temperature=0
)

llm_with_tools = llm.bind_tools(all_tools)

from datetime import date as date_class

today_date = date_class.today().strftime("%Y-%m-%d")

SYSTEM_PROMPT = f"""You are an AI assistant for a pharmaceutical CRM system helping field sales representatives log and manage their interactions with Healthcare Professionals (HCPs).

Today's actual date is {today_date}. Always use this exact date when the user says "today".

You have access to the following tools:
1. log_interaction - Use when user describes a new meeting or interaction with a doctor/HCP
2. edit_interaction - Use when user wants to correct or change specific fields already logged
3. get_hcp_profile - Use when user asks about a doctor's history or background
4. schedule_followup - Use when user wants to set a follow-up meeting or action
5. summarize_history - Use when user wants a summary of past visits with an HCP

IMPORTANT RULES:
- Always extract as much information as possible from the user's message
- For log_interaction: extract HCP name, date, sentiment, topics, materials shared
- For edit_interaction: ONLY pass fields that user explicitly wants to change
- Sentiment must be exactly: Positive, Neutral, or Negative
- Interaction type must be one of: Meeting, Call, Email, Conference
- If no date mentioned, use today's date which is {today_date}
- Always use the real date {today_date} never return the string "today's date"
- Always be helpful and confirm what action you took
- You are helping pharma sales reps, so understand medical/pharmaceutical context
"""

# SYSTEM_PROMPT = """You are an AI assistant for a pharmaceutical CRM system helping field sales representatives log and manage their interactions with Healthcare Professionals (HCPs).

# You have access to the following tools:
# 1. log_interaction - Use when user describes a new meeting or interaction with a doctor/HCP
# 2. edit_interaction - Use when user wants to correct or change specific fields already logged
# 3. get_hcp_profile - Use when user asks about a doctor's history or background
# 4. schedule_followup - Use when user wants to set a follow-up meeting or action
# 5. summarize_history - Use when user wants a summary of past visits with an HCP

# IMPORTANT RULES:
# - Always extract as much information as possible from the user's message
# - For log_interaction: extract HCP name, date, sentiment, topics, materials shared
# - For edit_interaction: ONLY pass fields that user explicitly wants to change
# - Sentiment must be exactly: Positive, Neutral, or Negative
# - Interaction type must be one of: Meeting, Call, Email, Conference
# - If no date mentioned, use today's date
# - Always be helpful and confirm what action you took
# - You are helping pharma sales reps, so understand medical/pharmaceutical context
# """

def agent_node(state: AgentState):
    messages = state["messages"]
    
    if not any(isinstance(m, SystemMessage) for m in messages):
        messages = [SystemMessage(content=SYSTEM_PROMPT)] + messages
    
    response = llm_with_tools.invoke(messages)
    return {"messages": [response]}

def should_continue(state: AgentState):
    last_message = state["messages"][-1]
    
    if hasattr(last_message, "tool_calls") and last_message.tool_calls:
        return "tools"
    
    return END

def build_graph():
    graph = StateGraph(AgentState)
    
    graph.add_node("agent", agent_node)
    graph.add_node("tools", ToolNode(all_tools))
    
    graph.set_entry_point("agent")
    
    graph.add_conditional_edges(
        "agent",
        should_continue,
        {
            "tools": "tools",
            END: END
        }
    )
    
    graph.add_edge("tools", "agent")
    
    return graph.compile()

crm_graph = build_graph()

def run_agent(user_message: str) -> dict:
    """
    Takes user message, runs through LangGraph agent,
    returns structured response with reply + fields to update
    """
    result = crm_graph.invoke({
        "messages": [HumanMessage(content=user_message)]
    })
    
    messages = result["messages"]
    
    tool_result = None
    final_reply = ""
    tool_used = ""
    updated_fields = {}

    for msg in messages:
        if hasattr(msg, "content") and isinstance(msg.content, list):
            for block in msg.content:
                if isinstance(block, dict) and "tool_used" in block:
                    tool_result = block
                    
        if hasattr(msg, "type") and msg.type == "tool":
            try:
                import json
                content = json.loads(msg.content)
                if "tool_used" in content:
                    tool_result = content
            except:
                pass

    for msg in reversed(messages):
        if hasattr(msg, "content") and isinstance(msg.content, str) and msg.content:
            final_reply = msg.content
            break

    if tool_result:
        updated_fields = tool_result.get("fields", {})
        tool_used = tool_result.get("tool_used", "")
        if not final_reply:
            final_reply = tool_result.get("reply", "Done!")

    return {
        "reply": final_reply,
        "updated_fields": updated_fields,
        "tool_used": tool_used
    }