import { useNavigate } from "react-router-dom"

function NavBar({ username, collapsed, onToggleSidebar }) {
  const navigate = useNavigate()

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <button className="navbar-hamburger" onClick={onToggleSidebar} title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
            <path d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z"/>
          </svg>
        </button>
        <svg className="navbar-icon" viewBox="0 0 24 24" fill="#16a34a" width="24" height="24">
          <path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm0 2.82l7 3.18-7 3.18L5 9l7-3.18zM6.5 13.4l4.5 2.46v4.2l-4.5-2.46v-4.2zm7 2.46l4.5-2.46v4.2l-4.5 2.46v-4.2z"/>
        </svg>
        <span className="navbar-brand">CampusPal</span>
      </div>

      <div className="navbar-right">
        <div className="profile-avatar" title="Profile">
          <svg viewBox="0 0 24 24" fill="white" width="20" height="20">
            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v1.2c0 .66.54 1.2 1.2 1.2h16.8c.66 0 1.2-.54 1.2-1.2v-1.2c0-3.2-6.4-4.8-9.6-4.8z"/>
          </svg>
        </div>
        <span className="navbar-username">{username || "Student"}</span>
        <button className="logout-btn" onClick={() => navigate("/login")}>
          Logout
        </button>
      </div>
    </nav>
  )
}

export default NavBar
