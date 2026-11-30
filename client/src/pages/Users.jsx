
import { useEffect, useState } from 'react'
import {
  Plus,
  Search,
  Users as UsersIcon,
  Pencil,
  Trash2,
  X,
  ShieldCheck
} from 'lucide-react'

import API from '../services/api'
import './Users.css'

function Users() {
  const [users, setUsers] = useState([])
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')

  const emptyForm = {
    name: '',
    email: '',
    password: '',
    role: 'staff',
    assignedLocations: []
  }

  const [formData, setFormData] = useState(emptyForm)

  const fetchData = async () => {
    try {
      const [usersRes, locationsRes] = await Promise.all([
        API.get('/users'),
        API.get('/locations')
      ])

      setUsers(usersRes.data)
      setLocations(locationsRes.data)
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData({
      ...formData,
      [name]: value
    })
  }

  const handleLocationChange = (id) => {
    const selected = formData.assignedLocations

    setFormData({
      ...formData,
      assignedLocations: selected.includes(id)
        ? selected.filter(item => item !== id)
        : [...selected, id]
    })
  }

  const openCreateForm = () => {
    setEditingId(null)
    setFormData(emptyForm)
    setError('')
    setShowForm(true)
  }

  const openEditForm = (user) => {
    setEditingId(user._id)

    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      assignedLocations: user.assignedLocations.map(
        location => location._id
      )
    })

    setError('')
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        assignedLocations: formData.assignedLocations
      }

      if (editingId) {
        await API.put(`/users/${editingId}`, payload)
      } else {
        await API.post('/users', {
          ...payload,
          password: formData.password
        })
      }

      setShowForm(false)
      setFormData(emptyForm)
      setEditingId(null)
      fetchData()
    } catch (error) {
      setError(error.response?.data?.message || 'Something went wrong')
    }
  }

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this user?'
    )

    if (!confirmed) return

    try {
      await API.delete(`/users/${id}`)
      fetchData()
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to delete user')
    }
  }

  const filteredUsers = users.filter(user =>
    `${user.name} ${user.email} ${user.role}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const getRoleClass = (role) => {
    return `role-badge ${role}`
  }

  return (
    <div className="users-page">

      <div className="users-header">
        <div>
          <h1>Users Management</h1>
          <p>Manage your team members and their access</p>
        </div>

        <button className="user-add-btn" onClick={openCreateForm}>
          <Plus size={18} />
          Add User
        </button>
      </div>

      <div className="users-stats">
        <div className="user-stat-card">
          <UsersIcon size={22} />
          <div>
            <h3>{users.length}</h3>
            <p>Total Users</p>
          </div>
        </div>

        <div className="user-stat-card">
          <ShieldCheck size={22} />
          <div>
            <h3>{users.filter(user => user.role === 'admin').length}</h3>
            <p>Admins</p>
          </div>
        </div>

        <div className="user-stat-card">
          <UsersIcon size={22} />
          <div>
            <h3>{users.filter(user => user.role === 'manager').length}</h3>
            <p>Managers</p>
          </div>
        </div>

        <div className="user-stat-card">
          <UsersIcon size={22} />
          <div>
            <h3>{users.filter(user => user.role === 'staff').length}</h3>
            <p>Staff</p>
          </div>
        </div>
      </div>

      <div className="users-content">

        <div className="users-toolbar">
          <div>
            <h2>All Users</h2>
            <p>Manage registered users</p>
          </div>

          <div className="users-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {error && <p className="users-error">{error}</p>}

        {loading ? (
          <p className="users-loading">Loading users...</p>
        ) : (
          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Assigned Locations</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map(user => (
                  <tr key={user._id}>
                    <td>
                      <div className="user-info">
                        <div className="user-avatar">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <strong>{user.name}</strong>
                      </div>
                    </td>

                    <td>{user.email}</td>

                    <td>
                      <span className={getRoleClass(user.role)}>
                        {user.role}
                      </span>
                    </td>

                    <td>
                      {user.assignedLocations.length > 0
                        ? user.assignedLocations.map(
                            location => location.name
                          ).join(', ')
                        : 'All / Not assigned'}
                    </td>

                    <td>
                      <div className="user-actions">
                        <button
                          className="user-edit-btn"
                          onClick={() => openEditForm(user)}
                          title="Edit user"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="user-delete-btn"
                          onClick={() => handleDelete(user._id)}
                          title="Delete user"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan="5" className="users-empty">
                      No users found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="user-modal-overlay">
          <div className="user-modal">

            <div className="user-modal-header">
              <div>
                <h2>{editingId ? 'Edit User' : 'Add New User'}</h2>
                <p>Enter user details below</p>
              </div>

              <button
                className="user-close-btn"
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="user-form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  required
                />
              </div>

              <div className="user-form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter email"
                  required
                />
              </div>

              {!editingId && (
                <div className="user-form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Minimum 8 characters"
                    minLength={8}
                    required
                  />
                </div>
              )}

              <div className="user-form-group">
                <label>Role</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                >
                  <option value="staff">Staff</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="user-form-group">
                <label>Assigned Locations</label>

                <div className="user-location-options">
                  {locations.map(location => (
                    <label key={location._id}>
                      <input
                        type="checkbox"
                        checked={formData.assignedLocations.includes(location._id)}
                        onChange={() => handleLocationChange(location._id)}
                      />
                      {location.name}
                    </label>
                  ))}
                </div>
              </div>

              {error && <p className="users-error">{error}</p>}

              <div className="user-form-actions">
                <button
                  type="button"
                  className="user-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="user-save-btn">
                  {editingId ? 'Update User' : 'Create User'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  )
}

export default Users
