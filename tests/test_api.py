"""
tests/test_api.py
Run with:  pytest tests/test_api.py -v
Make sure the backend is running (uvicorn main:app --reload) before running tests.
"""

import pytest
import requests

BASE_URL = "http://localhost:8000"


# ── /health ──────────────────────────────────────────────

def test_health_returns_200():
    """Backend should respond with HTTP 200."""
    response = requests.get(f"{BASE_URL}/health")
    assert response.status_code == 200, f"Expected 200, got {response.status_code}"


def test_health_status_field():
    """Response must contain a 'status' field."""
    response = requests.get(f"{BASE_URL}/health")
    data = response.json()
    assert "status" in data, "Missing 'status' field in /health response"


def test_health_model_field():
    """Response must contain a 'model' field."""
    response = requests.get(f"{BASE_URL}/health")
    data = response.json()
    assert "model" in data, "Missing 'model' field in /health response"


# ── /ask — valid question ─────────────────────────────────

def test_ask_returns_200():
    """A valid question should return HTTP 200."""
    payload = {"question": "How do I register for courses?"}
    response = requests.post(f"{BASE_URL}/ask", json=payload)
    assert response.status_code == 200, f"Expected 200, got {response.status_code}"


def test_ask_returns_answer_field():
    """Response must contain an 'answer' field."""
    payload = {"question": "What are the library opening hours?"}
    response = requests.post(f"{BASE_URL}/ask", json=payload)
    data = response.json()
    assert "answer" in data, "Missing 'answer' field in /ask response"


def test_ask_answer_is_not_empty():
    """The answer should not be an empty string."""
    payload = {"question": "How do I pay my tuition fees?"}
    response = requests.post(f"{BASE_URL}/ask", json=payload)
    data = response.json()
    assert data.get("answer", "").strip() != "", "Answer field is empty"


def test_ask_returns_timestamp():
    """Response must contain a 'timestamp' field."""
    payload = {"question": "When does the academic year start?"}
    response = requests.post(f"{BASE_URL}/ask", json=payload)
    data = response.json()
    assert "timestamp" in data, "Missing 'timestamp' field in /ask response"


# ── /ask — empty question (error handling) ────────────────

def test_ask_empty_question_returns_400():
    """Sending an empty question should return HTTP 400."""
    payload = {"question": ""}
    response = requests.post(f"{BASE_URL}/ask", json=payload)
    assert response.status_code == 400, f"Expected 400, got {response.status_code}"


def test_ask_empty_question_returns_detail():
    """400 response should include a 'detail' field explaining the error."""
    payload = {"question": ""}
    response = requests.post(f"{BASE_URL}/ask", json=payload)
    data = response.json()
    assert "detail" in data, "Missing 'detail' field in 400 error response"


def test_ask_whitespace_only_returns_400():
    """A question with only spaces should also be rejected with 400."""
    payload = {"question": "     "}
    response = requests.post(f"{BASE_URL}/ask", json=payload)
    assert response.status_code == 400, f"Expected 400 for whitespace-only input, got {response.status_code}"