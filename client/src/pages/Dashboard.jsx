
import { useEffect, useState } from 'react'

import {
  MapPin,
  ParkingSquare,
  CarFront,
  CalendarDays,
  Users,
  IndianRupee,
  Activity,
  CreditCard
} from 'lucide-react'

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts'

import API from '../services/api'
import './Dashboard.css'

function Dashboard() {
  const [stats, setStats] = useState({
    totalLocations: 0,
    totalUsers: 0,
    totalSlots: 0,
    availableSlots: 0,
    occupiedSlots: 0,
    totalVehicles: 0,
    activeParking: 0,
    totalBookings: 0,
    totalPayments: 0,
    totalRevenue: 0,
    completedPaymentCount: 0,
    pendingPayments: 0,
    failedPayments: 0,
    refundedPayments: 0
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const response = await API.get('/dashboard/stats')
        setStats(response.data)
      } catch (error) {
        setError(
          error.response?.data?.message ||
          'Unable to load dashboard statistics'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardStats()
  }, [])

  const statCards = [
    {
      title: 'Total Locations',
      value: stats.totalLocations,
      icon: MapPin,
      color: 'blue'
    },
    {
      title: 'Total Parking Slots',
      value: stats.totalSlots,
      icon: ParkingSquare,
      color: 'purple'
    },
    {
      title: 'Registered Vehicles',
      value: stats.totalVehicles,
      icon: CarFront,
      color: 'orange'
    },
    {
      title: 'Total Bookings',
      value: stats.totalBookings,
      icon: CalendarDays,
      color: 'green'
    },
    {
      title: 'Available Slots',
      value: stats.availableSlots,
      icon: Activity,
      color: 'blue'
    },
    {
      title: 'Active Parking',
      value: stats.activeParking,
      icon: CarFront,
      color: 'orange'
    },
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'purple'
    },
    {
      title: 'Total Revenue',
      value: `₹${Number(stats.totalRevenue).toLocaleString('en-IN')}`,
      icon: IndianRupee,
      color: 'green'
    }
  ]

  const occupancyData = [
    { name: 'Available', value: stats.availableSlots },
    { name: 'Occupied', value: stats.occupiedSlots }
  ]

  const paymentData = [
    { name: 'Completed', value: stats.completedPaymentCount },
    { name: 'Pending', value: stats.pendingPayments },
    { name: 'Failed', value: stats.failedPayments },
    { name: 'Refunded', value: stats.refundedPayments }
  ]

  const summaryData = [
    { name: 'Locations', value: stats.totalLocations },
    { name: 'Vehicles', value: stats.totalVehicles },
    { name: 'Bookings', value: stats.totalBookings },
    { name: 'Active Parking', value: stats.activeParking }
  ]

  return (
    <div className="dashboard">

      <div className="page-heading">
        <div>
          <h1>Dashboard Overview</h1>
          <p>
            Monitor your parking operations and business performance.
          </p>
        </div>

        <div className="dashboard-live">
          <span></span>
          Live Overview
        </div>
      </div>

      {loading ? (
        <p className="dashboard-message">
          Loading dashboard statistics...
        </p>
      ) : error ? (
        <p className="dashboard-error">{error}</p>
      ) : (
        <>
          <div className="stats-grid">
            {statCards.map((item) => {
              const Icon = item.icon

              return (
                <div className="stat-card" key={item.title}>
                  <div className="stat-top">
                    <div className={`stat-icon ${item.color}`}>
                      <Icon size={22} />
                    </div>
                  </div>

                  <h2>{item.value}</h2>
                  <p>{item.title}</p>
                </div>
              )
            })}
          </div>

          <div className="analytics-grid">

            {/* Parking Occupancy */}
            <div className="analytics-card">
              <div className="analytics-heading">
                <div>
                  <h2>Parking Occupancy</h2>
                  <p>Current parking slot availability</p>
                </div>
                <ParkingSquare size={20} />
              </div>

              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={occupancyData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={4}
                    >
                      <Cell fill="#2563eb" />
                      <Cell fill="#f59e0b" />
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-info">
                <div>
                  <span className="blue-dot"></span>
                  Available: <strong>{stats.availableSlots}</strong>
                </div>
                <div>
                  <span className="orange-dot"></span>
                  Occupied: <strong>{stats.occupiedSlots}</strong>
                </div>
              </div>
            </div>

            {/* Parking Summary */}
            <div className="analytics-card">
              <div className="analytics-heading">
                <div>
                  <h2>Parking Summary</h2>
                  <p>Overview of parking operations</p>
                </div>
                <Activity size={20} />
              </div>

              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={summaryData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar
                      dataKey="value"
                      fill="#2563eb"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Payment Analytics */}
            <div className="analytics-card">
              <div className="analytics-heading">
                <div>
                  <h2>Payment Analytics</h2>
                  <p>Payment status distribution</p>
                </div>
                <CreditCard size={20} />
              </div>

              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paymentData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={4}
                    >
                      <Cell fill="#16a34a" />
                      <Cell fill="#f59e0b" />
                      <Cell fill="#ef4444" />
                      <Cell fill="#8b5cf6" />
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Revenue Overview */}
            <div className="analytics-card revenue-card">
              <div className="analytics-heading">
                <div>
                  <h2>Revenue Overview</h2>
                  <p>Total successfully collected payments</p>
                </div>
                <IndianRupee size={20} />
              </div>

              <div className="revenue-content">
                <div className="revenue-icon">
                  <IndianRupee size={25} />
                </div>

                <h2>
                  ₹{Number(stats.totalRevenue).toLocaleString('en-IN')}
                </h2>

                <p>Collected Revenue</p>
              </div>

              <div className="revenue-footer">
                <CreditCard size={17} />
                <span>
                  {stats.completedPaymentCount} completed payments
                </span>
              </div>
            </div>

          </div>
        </>
      )}

    </div>
  )
}

export default Dashboard
