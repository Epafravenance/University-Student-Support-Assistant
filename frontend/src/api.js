const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function checkHealth() {
  const response = await fetch(`${API_URL}/health`);
  const data = await response.json();
  return data;
}

export async function askQuestion(question) {
  const response = await fetch(`${API_URL}/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });

  const data = await response.json();

  if (!response.ok) {
    // backend returned 400 or 503 — throw so App.jsx catches it
    throw new Error(data.detail || "Something went wrong");
  }

  return data;
}