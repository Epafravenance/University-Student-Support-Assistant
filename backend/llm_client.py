import os
from groq import Groq

client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

MODEL_NAME = os.environ.get("MODEL_NAME", "llama3-8b-8192")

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
    """Send a question to Groq and return the model's answer."""

    if _document_context["content"]:
        user_message = (
            f"The following is the content of an uploaded document "
            f"({_document_context['filename']}):\n\n"
            f"{_document_context['content'][:3000]}\n\n"
            f"Using this document as context, answer the student's question.\n"
            f"Student question: {question}"
        )
    else:
        user_message = question

    response = client.chat.completions.create(
        model=MODEL_NAME,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user",   "content": user_message},
        ],
        max_tokens=1024,
        temperature=0.7,
    )

    return response.choices[0].message.content.strip()