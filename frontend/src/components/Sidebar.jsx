function Sidebar({ onNewChat, chatHistory, activeChat, onSelectChat, collapsed }) {
  return (
    <aside className={`sidebar${collapsed ? " collapsed" : ""}`}>
      <button className="new-chat-btn" onClick={onNewChat}>
        <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
          <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
        </svg>
        New Chat
      </button>

      <div className="sidebar-divider" />

      <div className="sidebar-history">
        {(!chatHistory || chatHistory.length === 0) && (
          <p className="sidebar-empty">No chats yet</p>
        )}

        {chatHistory && ["Today", "Yesterday", "Previous"].map((group) => {
          const items = chatHistory.filter((c) => c.group === group)
          if (items.length === 0) return null
          return (
            <div key={group}>
              <p className="sidebar-group-label">{group}</p>
              {items.map((chat, i) => (
                <div
                  key={i}
                  className={`sidebar-chat-item ${activeChat === chat.id ? "active" : ""}`}
                  onClick={() => onSelectChat && onSelectChat(chat.id)}
                >
                  {chat.title}
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </aside>
  )
}

export default Sidebar
