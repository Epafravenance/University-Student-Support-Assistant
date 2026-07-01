import logging
import os
from datetime import datetime

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import requests as http_requests

from config import OLLAMA_URL, MODEL_NAME, FRONTEND_ORIGIN
from llm_client import ask_llm

# ---------- Logging setup ----------
os.makedirs("logs", exist_ok=True)
logging.basicConfig(
    filename="logs/app.log",
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
)

app = FastAPI()

# ---------- CORS: allow the React frontend to call this backend ----------
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN],
    allow_methods=["*"],
    allow_headers=["*"],
)


class AskRequest(BaseModel):
    question: str


@app.get("/health")
def health():
    try:
        r = http_requests.get(f"{OLLAMA_URL}/api/tags", timeout=3)
        r.raise_for_status()
        return {"status": "ok", "model": MODEL_NAME}
    except Exception as e:
        logging.error(f"Health check failed: {e}")
        return {"status": "error", "detail": "LLM not reachable"}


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
        logging.error(f"Error answering question '{question}': {e}")
        raise HTTPException(status_code=503, detail="Model is not running")