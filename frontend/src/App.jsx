import { useEffect, useRef, useState } from "react";
import { askQuestion, checkHealth, clearDocument, submitFeedback, uploadDocument } from "./api";
import "./App.css";

const TOPICS = [
  "Course registration","Examination rules","Library services",
  "ICT support","Hostel application","Fee payment",
  "Academic calendar","Student conduct",
];

const SUGGESTIONS = [
  "How do I register for courses?",
  "What are the examination rules?",
  "How do I apply for a hostel?",
  "How do I pay my tuition fees?",
];

const RATINGS = ["👍 Good", "😐 Average", "👎 Poor"];

// ── localStorage helpers ───────────────────────────────
function loadSessions() {
  try { return JSON.parse(localStorage.getItem("ussa-sessions")) || []; }
  catch { return []; }
}

function saveSessions(sessions) {
  localStorage.setItem("ussa-sessions", JSON.stringify(sessions));
}

function createSession() {
  return { id: Date.now().toString(), title: "New Chat", messages: [], ratings: {} };
}

export default function App() {
  const [sessions, setSessions]     = useState(() => {
    const saved = loadSessions();
    return saved.length > 0 ? saved : [createSession()];
  });
  const [activeId, setActiveId]     = useState(() => {
    const saved = loadSessions();
    return saved.length > 0 ? saved[0].id : null;
  });
  const [question, setQuestion]     = useState("");
  const [loading, setLoading]       = useState(false);
  const [status, setStatus]         = useState("checking");
  const [dark, setDark]             = useState(() => localStorage.getItem("ussa-dark") === "true");
  const [copiedIdx, setCopiedIdx]   = useState(null);
  const [docName, setDocName]       = useState(null);
  const [docLoading, setDocLoading] = useState(false);
  const [docError, setDocError]     = useState(null);

  const bottomRef = useRef(null);
  const inputRef  = useRef(null);
  const fileRef   = useRef(null);

  // active session object
  const activeSession = sessions.find((s) => s.id === activeId) || sessions[0];
  const messages      = activeSession?.messages  || [];
  const ratings       = activeSession?.ratings   || {};

  // ── Persist sessions ───────────────────────────────
  useEffect(() => { saveSessions(sessions); }, [sessions]);

  // ── Dark mode ──────────────────────────────────────
  useEffect(() => {
    localStorage.setItem("ussa-dark", dark);
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  }, [dark]);

  // ── Health check ───────────────────────────────────
  useEffect(() => {
    checkHealth()
      .then((d) => setStatus(d.status === "ok" ? "ok" : "error"))
      .catch(() => setStatus("error"));
  }, []);

  // ── Auto-scroll ────────────────────────────────────
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // ── Update a session's fields ──────────────────────
  function updateSession(id, patch) {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
  }

  // ── New chat ───────────────────────────────────────
  function handleNewChat() {
    const session = createSession();
    setSessions((prev) => [session, ...prev]);
    setActiveId(session.id);
    setQuestion("");
    setTimeout(() => inputRef.current?.focus(), 50);
  }

  // ── Switch session ─────────────────────────────────
  function handleSelectSession(id) {
    setActiveId(id);
    setQuestion("");
  }

  // ── Delete a session ───────────────────────────────
  function handleDeleteSession(e, id) {
    e.stopPropagation(); // don't trigger select
    setSessions((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      if (updated.length === 0) {
        const fresh = createSession();
        setActiveId(fresh.id);
        return [fresh];
      }
      if (id === activeId) setActiveId(updated[0].id);
      return updated;
    });
  }

  // ── Send question ──────────────────────────────────
  async function handleAsk(text) {
    const q = (text ?? question).trim();
    if (!q) { inputRef.current?.focus(); return; }

    const newMessages = [...messages, { role: "user", text: q }];

    // set title from first question
    const isFirst = messages.length === 0;
    updateSession(activeId, {
      messages: newMessages,
      title: isFirst ? q.slice(0, 40) + (q.length > 40 ? "…" : "") : activeSession.title,
    });

    setQuestion("");
    setLoading(true);

    try {
      const data = await askQuestion(q);
      updateSession(activeId, {
        messages: [...newMessages, {
          role: "assistant",
          text: data.answer,
          timestamp: data.timestamp,
          question: q,
        }],
      });
    } catch (err) {
      updateSession(activeId, {
        messages: [...newMessages, {
          role: "error",
          text: err.message || "Could not reach the server. Is the backend running?",
        }],
      });
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleAsk(); }
  }

  // ── Copy answer ────────────────────────────────────
  async function handleCopy(text, idx) {
    await navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  }

  // ── Feedback rating ────────────────────────────────
  async function handleRating(idx, msg, label) {
    const raw = label.split(" ")[1];
    updateSession(activeId, {
      ratings: { ...ratings, [idx]: label },
    });
    try { await submitFeedback(msg.question || "", msg.text, raw); }
    catch (_) {}
  }

  // ── Document upload ────────────────────────────────
  async function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setDocLoading(true);
    setDocError(null);
    try {
      await uploadDocument(file);
      setDocName(file.name);
    } catch (err) {
      setDocError(err.message);
    } finally {
      setDocLoading(false);
      e.target.value = "";
    }
  }

  async function handleClearDoc() {
    try { await clearDocument(); } catch (_) {}
    setDocName(null);
    setDocError(null);
  }

  const isEmpty = messages.length === 0;

  return (
    <div className="layout">
      {/* ══ SIDEBAR ══════════════════════════════════════ */}
      <aside className="sidebar">
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-icon">🎓</div>
          <span className="logo-text">USSA</span>
        </div>

        {/* New Chat button */}
        <button className="new-chat-btn" onClick={handleNewChat}>
          <span>＋</span> New Chat
        </button>

        {/* Scrollable middle */}
        <div className="sidebar-scroll">

        {/* Session list */}
        <div className="session-list-wrap">
          <p className="sidebar-label">Recent chats</p>
          <ul className="session-list">
            {sessions.map((s) => (
              <li
                key={s.id}
                className={`session-item ${s.id === activeId ? "active" : ""}`}
                onClick={() => handleSelectSession(s.id)}
              >
                <span className="session-title">{s.title}</span>
                <button
                  className="session-delete"
                  onClick={(e) => handleDeleteSession(e, s.id)}
                  title="Delete chat"
                >✕</button>
              </li>
            ))}
          </ul>
        </div>

        {/* Topics */}
        <p className="sidebar-label">I can help with</p>
        <ul className="topic-list">
          {TOPICS.map((t) => <li key={t} className="topic-item">{t}</li>)}
        </ul>

        {/* Document upload */}
        <div className="doc-section">
          <p className="sidebar-label" style={{ marginBottom: 8 }}>📄 Document Q&A</p>
          <button className="upload-btn" onClick={() => fileRef.current.click()} disabled={docLoading}>
            {docLoading ? "Uploading…" : "Upload .txt / .md"}
          </button>
          <input ref={fileRef} type="file" accept=".txt,.md"
            style={{ display: "none" }} onChange={handleFileChange} />
          {docName && (
            <div className="doc-name-row">
              <span className="doc-name">✅ {docName}</span>
              <button className="doc-remove-btn" onClick={handleClearDoc} title="Remove">✕</button>
            </div>
          )}
          {docError && <p className="doc-error">❌ {docError}</p>}
        </div>

        </div>{/* end sidebar-scroll */}

        {/* Status */}
        <div className="sidebar-footer">
          <div className={`status-dot ${status}`} />
          <span className="status-text">
            {status === "checking" && "Connecting…"}
            {status === "ok"       && "Assistant online"}
            {status === "error"    && "Backend offline"}
          </span>
        </div>
      </aside>

      {/* ══ CHAT PANEL ═══════════════════════════════════ */}
      <div className="chat-panel">
        {/* Header */}
        <header className="chat-header">
          <div>
            <h1 className="chat-title">University Student Support Assistant</h1>
            <p className="chat-sub">University of Dar es Salaam · IS 365</p>
          </div>
          <div className="header-actions">
            <button className="icon-btn" onClick={() => setDark((d) => !d)}
              title={dark ? "Light mode" : "Dark mode"}>
              {dark ? "☀️" : "🌙"}
            </button>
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
                  <button key={s} className="suggestion-btn" onClick={() => handleAsk(s)}>{s}</button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`row ${msg.role}`}>
              {msg.role !== "user" && (
                <div className="avatar">{msg.role === "assistant" ? "🎓" : "⚠️"}</div>
              )}
              <div className="bubble-wrap">
                <div className={`bubble ${msg.role}`}>{msg.text}</div>

                {msg.role === "assistant" && (
                  <div className="msg-footer">
                    {msg.timestamp && (
                      <span className="ts">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    )}
                    <button className="copy-btn" onClick={() => handleCopy(msg.text, i)}>
                      {copiedIdx === i ? "✅ Copied" : "📋 Copy"}
                    </button>
                    <div className="rating-row">
                      {RATINGS.map((label) => (
                        <button key={label}
                          className={`rating-btn ${ratings[i] === label ? "selected" : ""}`}
                          onClick={() => handleRating(i, msg, label)}
                          disabled={!!ratings[i]}>
                          {label}
                        </button>
                      ))}
                      {ratings[i] && <span className="rated-label">Thanks for your feedback!</span>}
                    </div>
                  </div>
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
          <textarea ref={inputRef} className="input-box"
            placeholder="Type your question… (Enter to send, Shift+Enter for new line)"
            value={question} onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKey} rows={2} disabled={loading} />
          <button className="send-btn" onClick={() => handleAsk()}
            disabled={loading || !question.trim()}>
            {loading ? <span className="btn-spinner" /> : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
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