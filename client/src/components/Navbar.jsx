
import { Menu, Bell, ChevronDown, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import './Navbar.css'
function Navbar({ openSidebar }) {
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    window.location.href = '/login'
  }

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          className="menu-button"
          onClick={openSidebar}
        >
          <Menu size={22} />
        </button>

        <div>
          <h3>Welcome back!</h3>
          <p>Here's what's happening with your parking business.</p>
        </div>
      </div>

      <div className="navbar-right">
        <button className="notification-button">
          <Bell size={20} />
          <span className="notification-dot" />
        </button>

        <div className="navbar-profile">
          <div className="profile-avatar">
            {user?.name?.charAt(0).toUpperCase()}
          </div>

          <div className="profile-info">
            <strong>{user?.name}</strong>
            <span>{user?.role}</span>
          </div>

          <ChevronDown size={16} />
        </div>

        <button
          className="logout-button"
          onClick={handleLogout}
          title="Logout"
        >
          <LogOut size={19} />
        </button>
      </div>
    </header>
  )
}

export default Navbar
