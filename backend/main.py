import logging
import os
from datetime import datetime

from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from config import MODEL_NAME, FRONTEND_ORIGIN
from llm_client import ask_llm, set_document_context

# ── Logging ────────────────────────────────────────────
os.makedirs("logs", exist_ok=True)
logging.basicConfig(
    filename="logs/app.log",
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
)

app = FastAPI()

# ── CORS ───────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN, "http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
    allow_origin_regex="https://.*\.vercel\.app",
)

# ── Models ─────────────────────────────────────────────
class AskRequest(BaseModel):
    question: str

class FeedbackRequest(BaseModel):
    question: str
    answer: str
    rating: str


# ── GET /health ────────────────────────────────────────
@app.get("/health")
def health():
    groq_key = os.environ.get("GROQ_API_KEY")
    if not groq_key:
        return {"status": "error", "detail": "GROQ_API_KEY not set"}
    return {"status": "ok", "model": MODEL_NAME}


# ── POST /ask ──────────────────────────────────────────
@app.post("/ask")
def ask(payload: AskRequest):
    question = payload.question.strip()
    if not question:
        logging.warning("Received empty question")
        raise HTTPException(status_code=400, detail="Question cannot be empty")
    try:
        answer = ask_llm(question)
        timestamp = datetime.now().isoformat()
        logging.info(f"Q: {question} | A: {answer}")
        return {"answer": answer, "timestamp": timestamp}
    except Exception as e:
        logging.error(f"Error answering '{question}': {e}")
        raise HTTPException(status_code=503, detail=f"Model error: {str(e)}")


# ── POST /feedback ─────────────────────────────────────
@app.post("/feedback")
def feedback(payload: FeedbackRequest):
    try:
        line = (
            f"{datetime.now().isoformat()} | "
            f"RATING: {payload.rating} | "
            f"Q: {payload.question[:120]} | "
            f"A: {payload.answer[:120]}\n"
        )
        with open("logs/feedback.log", "a", encoding="utf-8") as f:
            f.write(line)
        logging.info(f"Feedback received: {payload.rating}")
        return {"status": "ok"}
    except Exception as e:
        logging.error(f"Feedback error: {e}")
        raise HTTPException(status_code=500, detail="Could not save feedback")


# ── POST /upload ───────────────────────────────────────
@app.post("/upload")
async def upload(file: UploadFile = File(...)):
    filename = file.filename or ""
    if not (filename.endswith(".txt") or filename.endswith(".md")):
        raise HTTPException(status_code=400, detail="Only .txt and .md files are allowed")
    try:
        content = await file.read()
        text = content.decode("utf-8")
        set_document_context(text, filename)
        logging.info(f"Document uploaded: {filename} ({len(text)} chars)")
        return {"status": "ok", "filename": filename}
    except Exception as e:
        logging.error(f"Upload error: {e}")
        raise HTTPException(status_code=500, detail="Could not read file")


# ── DELETE /upload/clear ───────────────────────────────
@app.delete("/upload/clear")
def clear_upload():
    set_document_context(None, None)
    logging.info("Document context cleared")
    return {"status": "ok"}