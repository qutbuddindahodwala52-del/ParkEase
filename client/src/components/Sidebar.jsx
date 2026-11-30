
import { NavLink } from 'react-router-dom'
import './Sidebar.css'

import {
  LayoutDashboard,
  MapPin,
  ParkingSquare,
  CarFront,
  CalendarDays,
  ClipboardList,
  CreditCard,
  Users,
  X,
  Info
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

function Sidebar({ isOpen, closeSidebar }) {
  const { user } = useAuth()

  const menuItems = [
    {
      title: 'Dashboard',
      path: '/dashboard',
      icon: LayoutDashboard
    },
    {
      title: 'Locations',
      path: '/locations',
      icon: MapPin
    },
    {
      title: 'Parking Slots',
      path: '/parking-slots',
      icon: ParkingSquare
    },
    {
      title: 'Vehicles',
      path: '/vehicles',
      icon: CarFront
    },
    {
      title: 'Bookings',
      path: '/bookings',
      icon: CalendarDays
    },
    {
      title: 'Parking Records',
      path: '/parking-records',
      icon: ClipboardList
    },
    {
      title: 'Payments',
      path: '/payments',
      icon: CreditCard
    }
  ]

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeSidebar}
        />
      )}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>

        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <ParkingSquare size={25} />
          </div>

          <div>
            <h2>ParkEase</h2>
            <span>Parking Management</span>
          </div>

          <button
            className="sidebar-close"
            onClick={closeSidebar}
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">WORKSPACE</p>

          <nav className="sidebar-menu">
            {menuItems.map(item => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    isActive ? 'sidebar-link active' : 'sidebar-link'
                  }
                  onClick={closeSidebar}
                >
                  <Icon size={19} />
                  <span>{item.title}</span>
                </NavLink>
              )
            })}

            {user?.role === 'admin' && (
              <>
                <p className="sidebar-label management-label">
                  MANAGEMENT
                </p>

                <NavLink
                  to="/users"
                  className={({ isActive }) =>
                    isActive ? 'sidebar-link active' : 'sidebar-link'
                  }
                  onClick={closeSidebar}
                >
                  <Users size={19} />
                  <span>Users</span>
                </NavLink>
              </>
            )}

            <p className="sidebar-label management-label">
              GENERAL
            </p>

            <NavLink
              to="/about"
              className={({ isActive }) =>
                isActive ? 'sidebar-link active' : 'sidebar-link'
              }
              onClick={closeSidebar}
            >
              <Info size={19} />
              <span>About</span>
            </NavLink>

          </nav>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-version">
            <span className="version-dot" />
            <span>ParkEase v1.0</span>
          </div>
        </div>

      </aside>
    </>
  )
}

export default Sidebar
