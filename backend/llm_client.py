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

# Holds uploaded document content (set via /upload endpoint)
_document_context = {"content": None, "filename": None}


def set_document_context(content, filename):
    _document_context["content"] = content
    _document_context["filename"] = filename


def ask_llm(question: str) -> str:
    """Send a question to Ollama. If a document is uploaded, include it as context."""
    if _document_context["content"]:
        prompt = (
            f"The following is the content of an uploaded document "
            f"({_document_context['filename']}):\n\n"
            f"{_document_context['content'][:3000]}\n\n"
            f"Using this document as context, answer the student's question.\n"
            f"Student question: {question}"
        )
    else:
        prompt = f"{SYSTEM_PROMPT}\n\nStudent question: {question}"

    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "stream": False,
    }
    response = requests.post(f"{OLLAMA_URL}/api/generate", json=payload, timeout=60)
    response.raise_for_status()
    return response.json().get("response", "").strip()