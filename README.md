# University Student Support Assistant

A self-hosted AI chatbot for university student support services, built with FastAPI, React, and a locally running LLM via Ollama.

> IS 365 Assignment — College of Information And Communication Technology, University of Dar es Salaam

---

## What it does

Answers student questions about:
- Course registration
- Examination rules
- Library services
- ICT support
- Hostel application
- Fee payment
- Academic calendar
- Student conduct

The model runs **entirely on your own machine** — no internet, no external API, no OpenAI.

---

## System Architecture

```
User
 │
 ▼
React Frontend        (http://localhost:5173)
 │  fetch POST /ask
 ▼
FastAPI Backend        (http://localhost:8000)
 │  requests POST /api/generate
 ▼
Ollama (llama3.2:1b)  (http://localhost:11434)
 │
 ▼
Generated Response → back up the chain → displayed in UI
```

---

## Tech Stack

| Layer | Tool |
|---|---|
| Frontend | React + Vite |
| Backend | FastAPI + Uvicorn |
| LLM serving | Ollama |
| Model | llama3.2:1b |
| Testing | pytest |
| Logging | Python logging module |

---

## Prerequisites

Install these before anything else:

- [Python 3.10+](https://www.python.org/downloads/)
- [Node.js 18+](https://nodejs.org/) (includes npm)
- [Ollama](https://ollama.com/download) — download and install for your OS
- [Git](https://git-scm.com/)

---

## Setup & Running

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/University-Student-Support-Assistant.git
cd University-Student-Support-Assistant
```

### 2. Pull and start the LLM

```bash
ollama pull llama3.2:1b
ollama run llama3.2:1b
```

You can close the interactive chat (`/bye`) — Ollama keeps running in the background.

### 3. Set up and run the backend

```bash
cd backend

# Create and activate virtual environment
python -m venv venv

# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

# Install dependencies
pip install -r ../requirements.txt

# Create the backend .env file
echo OLLAMA_URL=http://localhost:11434 > .env
echo MODEL_NAME=llama3.2:1b >> .env
echo FRONTEND_ORIGIN=http://localhost:5173 >> .env

# Run the backend
uvicorn main:app --reload
```

Backend is running at **http://localhost:8000**
Swagger UI (API docs) available at **http://localhost:8000/docs**

### 4. Set up and run the frontend

Open a **new terminal** (keep backend running):

```bash
cd frontend
npm install
npm run dev
```

Frontend is running at **http://localhost:5173**

---

## Testing

With the backend running, open a third terminal:

```bash
cd backend
venv\Scripts\activate   # or source venv/bin/activate on Mac/Linux
cd ..
pytest tests/test_api.py -v
```

Expected output: 10 tests, all PASSED.

---

## Project Structure

```
University-Student-Support-Assistant/
├── backend/
│   ├── main.py           # FastAPI app — /health and /ask endpoints
│   ├── llm_client.py     # Talks to Ollama, holds the system prompt
│   ├── config.py         # Reads settings from .env
│   └── logs/
│       └── app.log       # Auto-generated — logs all questions, answers, errors
├── frontend/
│   └── src/
│       ├── App.jsx       # Chat UI
│       ├── App.css       # Styling
│       └── api.js        # All fetch calls to the backend
├── tests/
│   └── test_api.py       # pytest test suite (10 tests)
├── docs/
│   ├── screenshots/      # Evidence screenshots for each task
│   └── report.md         # Technical report
├── requirements.txt      # Python dependencies
├── CONVENTIONS.md        # API contract, ports, git rules
└── README.md
```

---

## Environment Variables

### backend/.env
```
OLLAMA_URL=http://localhost:11434
MODEL_NAME=llama3.2:1b
FRONTEND_ORIGIN=http://localhost:5173
```

### frontend/.env
```
VITE_API_URL=http://localhost:8000
```

---

## API Reference

### GET /health
Check if the backend and LLM are reachable.

**Response 200:**
```json
{"status": "ok", "model": "llama3.2:1b"}
```
**Response 503:**
```json
{"status": "error", "detail": "LLM not reachable"}
```

### POST /ask
Send a student question and get an answer.

**Request body:**
```json
{"question": "How do I register for courses?"}
```
**Response 200:**
```json
{"answer": "...", "timestamp": "2026-06-25T10:00:00"}
```
**Response 400:**
```json
{"detail": "Question cannot be empty"}
```
**Response 503:**
```json
{"detail": "Model is not running"}
```

---

## Error Handling

| Situation | Behaviour |
|---|---|
| Backend not running | Frontend status badge shows 🔴 Backend Offline |
| Ollama not running | `/health` returns `503`, `/ask` returns `503` with clear message |
| Empty question submitted | Frontend disables send button; backend returns `400` |
| Slow response | Frontend shows animated loading dots |

---

## Logging

All interactions are automatically logged to `backend/logs/app.log`:

```
2026-06-25 10:00:00 | INFO  | Q: How do I register? | A: You can register via...
2026-06-25 10:01:00 | ERROR | Error answering question: Model is not running
```

---git branch

## Notes

- The `venv/` folder and `.env` files are excluded from Git (`.gitignore`) — each person sets these up locally.
- `backend/logs/app.log` is also excluded from Git.
- The system prompt in `llm_client.py` restricts the assistant to university-related topics only.