import { useEffect, useRef, useState } from "react";
import { askQuestion, checkHealth } from "./api";
import "./App.css";

const TOPICS = [
  "Course registration",
  "Examination rules",
  "Library services",
  "ICT support",
  "Hostel application",
  "Fee payment",
  "Academic calendar",
  "Student conduct",
];

const SUGGESTIONS = [
  "How do I register for courses?",
  "What are the exam rules?",
  "How do I apply for a hostel?",
  "How do I pay my fees?",
];

export default function App() {
  const [question, setQuestion]     = useState("");
  const [messages, setMessages]     = useState([]);
  const [loading, setLoading]       = useState(false);
  const [status, setStatus]         = useState("checking");
  const bottomRef                   = useRef(null);
  const inputRef                    = useRef(null);

  useEffect(() => {
    checkHealth()
      .then((d) => setStatus(d.status === "ok" ? "ok" : "error"))
      .catch(() => setStatus("error"));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function handleAsk(text) {
    const q = (text ?? question).trim();
    if (!q) { inputRef.current?.focus(); return; }

    setMessages((p) => [...p, { role: "user", text: q }]);
    setQuestion("");
    setLoading(true);

    try {
      const data = await askQuestion(q);
      setMessages((p) => [...p, {
        role: "assistant",
        text: data.answer,
        timestamp: data.timestamp,
      }]);
    } catch (err) {
      setMessages((p) => [...p, {
        role: "error",
        text: err.message || "Could not reach the server. Is the backend running?",
      }]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleAsk(); }
  }

  const isEmpty = messages.length === 0;

  return (
    <div className="layout">
      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">🎓</div>
          <span className="logo-text">USSA</span>
        </div>

        <p className="sidebar-label">I can help with</p>
        <ul className="topic-list">
          {TOPICS.map((t) => (
            <li key={t} className="topic-item">{t}</li>
          ))}
        </ul>

        <div className="sidebar-footer">
          <div className={`status-dot ${status}`} />
          <span className="status-text">
            {status === "checking" && "Connecting…"}
            {status === "ok"       && "Assistant online"}
            {status === "error"    && "Backend offline"}
          </span>
        </div>
      </aside>

      {/* ── Main chat ── */}
      <div className="chat-panel">
        {/* Header */}
        <header className="chat-header">
          <div>
            <h1 className="chat-title">University Student Support Assistant</h1>
            <p className="chat-sub">University of Dar es Salaam · IS 365</p>
          </div>
        </header>

        {/* Messages */}
        <main className="messages">
          {isEmpty && (
            <div className="welcome">
              <h2 className="welcome-heading">Hello! How can I help you today?</h2>
              <p className="welcome-sub">Try one of these questions to get started:</p>
              <div className="suggestions">
                {SUGGESTIONS.map((s) => (
                  <button key={s} className="suggestion-btn" onClick={() => handleAsk(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`row ${msg.role}`}>
              {msg.role !== "user" && (
                <div className="avatar">
                  {msg.role === "assistant" ? "🎓" : "⚠️"}
                </div>
              )}
              <div className="bubble-wrap">
                <div className={`bubble ${msg.role}`}>{msg.text}</div>
                {msg.timestamp && (
                  <span className="ts">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                )}
              </div>
              {msg.role === "user" && <div className="avatar user-av">You</div>}
            </div>
          ))}

          {loading && (
            <div className="row assistant">
              <div className="avatar">🎓</div>
              <div className="bubble-wrap">
                <div className="bubble assistant loading-bubble">
                  <span className="dot" /><span className="dot" /><span className="dot" />
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </main>

        {/* Input */}
        <footer className="input-row">
          <textarea
            ref={inputRef}
            className="input-box"
            placeholder="Type your question… (Enter to send, Shift+Enter for new line)"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKey}
            rows={2}
            disabled={loading}
          />
          <button
            className="send-btn"
            onClick={() => handleAsk()}
            disabled={loading || !question.trim()}
          >
            {loading ? (
              <span className="btn-spinner" />
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            )}
          </button>
        </footer>
      </div>
    </div>
  );
}