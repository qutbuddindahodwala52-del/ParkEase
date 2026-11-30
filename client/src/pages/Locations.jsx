
import { useEffect, useState } from 'react'
import {
  Plus,
  MapPin,
  Search,
  Pencil,
  Trash2,
  X
} from 'lucide-react'

import API from '../services/api'
import './Locations.css'

const initialForm = {
  name: '',
  address: '',
  city: '',
  totalSlots: '',
  hourlyRate: ''
}

function Locations() {
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const [formData, setFormData] = useState(initialForm)

  const fetchLocations = async () => {
    try {
      const response = await API.get('/locations')
      setLocations(response.data)
    } catch (error) {
      setError(
        error.response?.data?.message || 'Unable to load locations'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLocations()
  }, [])

  const openAddForm = () => {
    setEditingId(null)
    setFormData(initialForm)
    setError('')
    setShowForm(true)
  }

  const openEditForm = (location) => {
    setEditingId(location._id)

    setFormData({
      name: location.name,
      address: location.address,
      city: location.city,
      totalSlots: location.totalSlots,
      hourlyRate: location.hourlyRate
    })

    setError('')
    setShowForm(true)
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    const locationData = {
      ...formData,
      totalSlots: Number(formData.totalSlots),
      hourlyRate: Number(formData.hourlyRate)
    }

    try {
      if (editingId) {
        await API.put(`/locations/${editingId}`, locationData)
      } else {
        await API.post('/locations', locationData)
      }

      setShowForm(false)
      setEditingId(null)
      setFormData(initialForm)
      setLoading(true)

      await fetchLocations()
    } catch (error) {
      setError(
        error.response?.data?.message || 'Unable to save location'
      )
    } finally {
      setSaving(false)
    }
  }

  const filteredLocations = locations.filter(location =>
    location.name.toLowerCase().includes(search.toLowerCase()) ||
    location.city.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="locations-page">
      <div className="page-heading">
        <div>
          <h1>Parking Locations</h1>
          <p>Manage all your parking locations from one place.</p>
        </div>

        <button className="primary-button" onClick={openAddForm}>
          <Plus size={18} />
          Add Location
        </button>
      </div>

      <div className="locations-toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search locations..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {error && !showForm && <p className="page-error">{error}</p>}

      {loading ? (
        <p className="page-message">Loading locations...</p>
      ) : filteredLocations.length === 0 ? (
        <div className="empty-state">
          <MapPin size={35} />
          <h3>No locations found</h3>
          <p>Add your first parking location to get started.</p>
        </div>
      ) : (
        <div className="locations-grid">
          {filteredLocations.map(location => (
            <div className="location-card" key={location._id}>
              <div className="location-card-top">
                <div className="location-icon">
                  <MapPin size={22} />
                </div>

                <span className={`status-badge ${location.status.toLowerCase()}`}>
                  {location.status}
                </span>
              </div>

              <h3>{location.name}</h3>
              <p className="location-address">{location.address}</p>

              <div className="location-details">
                <span>City</span>
                <strong>{location.city}</strong>
              </div>

              <div className="location-details">
                <span>Total Slots</span>
                <strong>{location.totalSlots}</strong>
              </div>

              <div className="location-details">
                <span>Hourly Rate</span>
                <strong>₹{location.hourlyRate}</strong>
              </div>

              <div className="location-actions">
                <button
                  title="Edit Location"
                  onClick={() => openEditForm(location)}
                >
                  <Pencil size={16} />
                </button>

                <button title="Delete Location" disabled>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay">
          <div className="location-modal">
            <div className="modal-header">
              <div>
                <h2>{editingId ? 'Edit Location' : 'Add New Location'}</h2>
                <p>Enter your parking location details.</p>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-form-group">
                <label>Location Name</label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter location name"
                  required
                />
              </div>

              <div className="modal-form-group">
                <label>Address</label>
                <input
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter full address"
                  required
                />
              </div>

              <div className="modal-form-group">
                <label>City</label>
                <input
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Enter city"
                  required
                />
              </div>

              <div className="modal-form-row">
                <div className="modal-form-group">
                  <label>Total Slots</label>
                  <input
                    type="number"
                    name="totalSlots"
                    min="1"
                    value={formData.totalSlots}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="modal-form-group">
                  <label>Hourly Rate (₹)</label>
                  <input
                    type="number"
                    name="hourlyRate"
                    min="0"
                    value={formData.hourlyRate}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {error && <p className="page-error">{error}</p>}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update Location'
                      : 'Create Location'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Locations
