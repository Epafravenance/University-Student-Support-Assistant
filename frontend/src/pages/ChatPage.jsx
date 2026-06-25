import { useState, useRef, useEffect } from "react"
import { useLocation } from "react-router-dom"
import { askQuestion } from "../api.js"
import NavBar from "../components/NavBar.jsx"
import Sidebar from "../components/Sidebar.jsx"

function ChatPage() {
  const location = useLocation()
  const username = location.state?.username || "Student"

  const [messages, setMessages] = useState([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [chatHistory, setChatHistory] = useState([])
  const [activeChat, setActiveChat] = useState(null)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, loading])

  async function handleSend(e) {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMsg = { role: "user", text: input.trim() }
    setMessages((prev) => [...prev, userMsg])
    setInput("")
    setLoading(true)
    setError(null)

    try {
      const data = await askQuestion(userMsg.text)
      const botMsg = {
        role: "bot",
        text: data.answer,
        timestamp: data.timestamp,
      }
      setMessages((prev) => [...prev, botMsg])
    } catch (err) {
      setError(err.message || "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  function handleNewChat() {
    if (messages.length > 0) {
      const title = messages[0]?.text?.slice(0, 40) || "New Chat"
      setChatHistory((prev) => [
        { id: Date.now(), title: title + (messages[0]?.text?.length > 40 ? "..." : ""), group: "Today" },
        ...prev,
      ])
    }
    setMessages([])
    setError(null)
    setActiveChat(null)
  }

  function handleSelectChat(id) {
    setActiveChat(id)
  }

  function handleToggleSidebar() {
    setSidebarCollapsed((prev) => !prev)
  }

  return (
    <div className="app">
      <NavBar username={username} collapsed={sidebarCollapsed} onToggleSidebar={handleToggleSidebar} />
      <div className="app-body">
        <Sidebar
          onNewChat={handleNewChat}
          chatHistory={chatHistory}
          activeChat={activeChat}
          onSelectChat={handleSelectChat}
          collapsed={sidebarCollapsed}
        />
        <main className="main-content">
          <div className="chat-area">
            {messages.length === 0 && !loading && (
              <div className="welcome">
                <p>Welcome, {username}! Ask me anything about university services.</p>
                <p className="hints">
                  Try: <em>"How do I register for courses?"</em> or{" "}
                  <em>"When is the exam period?"</em>
                </p>
              </div>
            )}

            {messages.map((msg, i) => (
              <div key={i} className={`message ${msg.role}`}>
                {msg.role === "user" ? (
                  <div className="bubble">
                    <p>{msg.text}</p>
                    {msg.timestamp && (
                      <span className="time">{formatTime(msg.timestamp)}</span>
                    )}
                  </div>
                ) : (
                  <div className="ai-text">
                    <p>{msg.text}</p>
                    {msg.timestamp && (
                      <span className="time">{formatTime(msg.timestamp)}</span>
                    )}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="message bot">
                <div className="ai-text">
                  <span className="dot-pulse" />
                </div>
              </div>
            )}

            {error && (
              <div className="error-banner">
                <span>Error: {error}</span>
                <button onClick={() => setError(null)}>Dismiss</button>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          <form className="input-bar" onSubmit={handleSend}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question..."
              disabled={loading}
            />
            <button type="submit" disabled={loading || !input.trim()}>
              Send
            </button>
          </form>
        </main>
      </div>
    </div>
  )

  function formatTime(ts) {
    if (!ts) return ""
    const d = new Date(ts)
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }
}

export default ChatPage
