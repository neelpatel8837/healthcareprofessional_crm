# HCP CRM — AI-First Healthcare Professional Interaction Logger

An AI-powered CRM system for pharmaceutical field representatives to log
and manage interactions with Healthcare Professionals (HCPs) using
natural language via a conversational AI assistant.

---

## Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | React (Vite) + Redux Toolkit      |
| Backend   | Python + FastAPI                  |
| AI Agent  | LangGraph                         |
| LLM       | Groq — llama-3.3-70b-versatile    |
| Database  | MySQL (XAMPP) via SQLAlchemy      |
| Font      | Inter                             |

> Note: The task originally specified gemma2-9b-it model on Groq,
> but this model was officially decommissioned by Groq as of 2025.
> llama-3.3-70b-versatile is used as recommended by the task document
> and Groq's official deprecation guide.

---

## Project Structure

```text
Healthcare_Professional_CRM/
├── backend/
│   ├── main.py              # FastAPI app + endpoints
│   ├── database.py          # MySQL connection via SQLAlchemy
│   ├── schemas.py           # Pydantic schemas
│   ├── agent/
│   │   ├── graph.py         # LangGraph agent graph
│   │   └── tools.py         # 5 LangGraph tools
│   └── models/
│       └── interaction.py   # DB model
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── FormPanel.jsx    # Left panel — form display
│       │   └── ChatPanel.jsx    # Right panel — AI chat
│       ├── store/
│       │   ├── store.js
│       │   └── interactionSlice.js
│       └── App.jsx
└── README.md
```

---

## 5 LangGraph Tools

| # | Tool | Trigger Example |
|---|------|----------------|
| 1 | log_interaction | "Met Dr. Smith, discussed Product X, sentiment positive" |
| 2 | edit_interaction | "Sorry, name was Dr. John, sentiment was negative" |
| 3 | get_hcp_profile | "Tell me about Dr. Smith before my visit" |
| 4 | schedule_followup | "Schedule follow-up with Dr. Smith next Monday" |
| 5 | summarize_history | "Summarize my last visits with Dr. Smith" |

---

## Setup Instructions

### Prerequisites
- Python 3.12+
- Node.js 22+
- XAMPP (MySQL running)
- Groq API Key

### Backend Setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt

# Create .env file
echo GROQ_API_KEY=your_key_here > .env
echo DATABASE_URL=mysql+pymysql://root:@localhost:3306/hcp_crm >> .env

uvicorn main:app --reload
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Database
- Start XAMPP → Start MySQL
- Create database named `hcp_crm` in phpMyAdmin
- Tables are auto-created on backend startup

---

## How It Works

```text
User types natural language in chat
↓
FastAPI /chat endpoint
↓
LangGraph Agent runs
↓
LLM picks correct tool
↓
Tool extracts data + saves to DB
↓
Returns { fields, reply, tool_used }
↓
Redux updates form fields
↓
Form auto-populates on left panel
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /chat | Main AI chat endpoint |
| POST | /interactions | Save interaction to DB |
| GET | /interactions | Get all interactions |
| GET | /interactions/{id} | Get single interaction |
| PUT | /interactions/{id} | Update interaction |
