const API = import.meta.env.VITE_API_URL || "http://localhost:8000"

export async function askQuestion(question) {
  if (!question.trim()) {
    throw new Error("Question cannot be empty")
  }

  // MOCK — delete this block when the real backend is ready
  await new Promise((r) => setTimeout(r, 1000))
  return {
    answer: `You asked: "${question}". This is a mock response. When the backend is ready, I'll connect to the actual LLM running on Ollama. Try asking about registration, exams, library, or fees!`,
    timestamp: new Date().toISOString(),
  }

  // REAL — uncomment when backend is ready
  // const res = await fetch(`${API}/ask`, {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify({ question }),
  // })
  // if (!res.ok) {
  //   const err = await res.json()
  //   throw new Error(err.detail || "Something went wrong")
  // }
  // return res.json()
}

export async function checkHealth() {
  // MOCK — delete when real backend is ready
  return { status: "ok", model: "llama3.2:1b" }

  // REAL — uncomment when backend is ready
  // const res = await fetch(`${API}/health`)
  // if (!res.ok) throw new Error("LLM not reachable")
  // return res.json()
}
