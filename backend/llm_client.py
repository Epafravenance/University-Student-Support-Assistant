import requests
from config import OLLAMA_URL, MODEL_NAME

SYSTEM_PROMPT = (
    "You are a University Student Support Assistant. "
    "Only answer questions about course registration, examination rules, "
    "library services, ICT support, hostel application, fee payment, "
    "academic calendar, and student conduct. "
    "Be concise and clear. If you are unsure, tell the student to contact "
    "the relevant university office."
)


def ask_llm(question: str) -> str:
    """Send a question to Ollama and return the model's text answer.
    Raises an exception if Ollama is unreachable."""
    payload = {
        "model": MODEL_NAME,
        "prompt": f"{SYSTEM_PROMPT}\n\nStudent question: {question}",
        "stream": False,
    }
    response = requests.post(f"{OLLAMA_URL}/api/generate", json=payload, timeout=60)
    response.raise_for_status()
    data = response.json()
    return data.get("response", "").strip()