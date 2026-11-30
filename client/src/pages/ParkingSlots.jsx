
import { useEffect, useState } from 'react'

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ParkingSquare
} from 'lucide-react'

import API from '../services/api'
import './ParkingSlots.css'

function ParkingSlots() {
  const [slots, setSlots] = useState([])
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const [formData, setFormData] = useState({
    slotNumber: '',
    location: '',
    vehicleType: 'Both',
    floor: 'Ground Floor'
  })

  const fetchData = async () => {
    try {
      const [slotResponse, locationResponse] = await Promise.all([
        API.get('/parking-slots'),
        API.get('/locations')
      ])

      setSlots(slotResponse.data)
      setLocations(locationResponse.data)
      setError('')
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to load parking slots'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const openAddForm = () => {
    setEditingId(null)

    setFormData({
      slotNumber: '',
      location: '',
      vehicleType: 'Both',
      floor: 'Ground Floor'
    })

    setShowForm(true)
  }

  const openEditForm = (slot) => {
    setEditingId(slot._id)

    setFormData({
      slotNumber: slot.slotNumber,
      location: slot.location?._id || '',
      vehicleType: slot.vehicleType,
      floor: slot.floor
    })

    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      if (editingId) {
        await API.put(`/parking-slots/${editingId}`, formData)
      } else {
        await API.post('/parking-slots', formData)
      }

      setShowForm(false)
      setEditingId(null)

      await fetchData()
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to save parking slot'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this parking slot?'
    )

    if (!confirmed) return

    try {
      await API.delete(`/parking-slots/${id}`)
      await fetchData()
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to delete parking slot'
      )
    }
  }

  const filteredSlots = slots.filter((slot) =>
    `${slot.slotNumber} ${slot.location?.name || ''} ${slot.vehicleType}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div className="parking-slots-page">

      <div className="page-heading">
        <div>
          <h1>Parking Slots</h1>
          <p>Manage parking spaces across all your locations.</p>
        </div>

        <button className="add-slot-button" onClick={openAddForm}>
          <Plus size={18} />
          Add Parking Slot
        </button>
      </div>

      <div className="slots-toolbar">
        <div className="slots-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search parking slots..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="slots-count">
          Total Slots: <strong>{slots.length}</strong>
        </div>
      </div>

      {error && <p className="slots-error">{error}</p>}

      {loading ? (
        <p className="slots-message">Loading parking slots...</p>
      ) : filteredSlots.length === 0 ? (
        <div className="slots-empty">
          <ParkingSquare size={42} />
          <h3>No parking slots found</h3>
          <p>Add your first parking slot to get started.</p>
        </div>
      ) : (
        <div className="slots-grid">
          {filteredSlots.map((slot) => (
            <div className="slot-card" key={slot._id}>

              <div className="slot-card-top">
                <div className="slot-icon">
                  <ParkingSquare size={23} />
                </div>

                <span className={`slot-status ${slot.status.toLowerCase()}`}>
                  {slot.status}
                </span>
              </div>

              <h2>{slot.slotNumber}</h2>

              <p className="slot-location">
                {slot.location?.name || 'Unknown Location'}
              </p>

              <div className="slot-details">
                <span>Vehicle Type</span>
                <strong>{slot.vehicleType}</strong>
              </div>

              <div className="slot-details">
                <span>Floor</span>
                <strong>{slot.floor}</strong>
              </div>

              <div className="slot-actions">
                <button onClick={() => openEditForm(slot)}>
                  <Pencil size={16} />
                  Edit
                </button>

                <button
                  className="delete-slot-button"
                  onClick={() => handleDelete(slot._id)}
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay">
          <div className="slot-modal">

            <div className="modal-header">
              <div>
                <h2>
                  {editingId ? 'Edit Parking Slot' : 'Add Parking Slot'}
                </h2>
                <p>Enter parking slot details below.</p>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="modal-form-group">
                <label>Slot Number</label>
                <input
                  type="text"
                  name="slotNumber"
                  placeholder="Example: A-101"
                  value={formData.slotNumber}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="modal-form-group">
                <label>Location</label>
                <select
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Location</option>

                  {locations.map((location) => (
                    <option key={location._id} value={location._id}>
                      {location.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="modal-form-row">

                <div className="modal-form-group">
                  <label>Vehicle Type</label>
                  <select
                    name="vehicleType"
                    value={formData.vehicleType}
                    onChange={handleChange}
                  >
                    <option value="Both">Both</option>
                    <option value="Car">Car</option>
                    <option value="Bike">Bike</option>
                  </select>
                </div>

                <div className="modal-form-group">
                  <label>Floor</label>
                  <select
                    name="floor"
                    value={formData.floor}
                    onChange={handleChange}
                  >
                    <option value="Ground Floor">Ground Floor</option>
                    <option value="First Floor">First Floor</option>
                    <option value="Second Floor">Second Floor</option>
                    <option value="Basement 1">Basement 1</option>
                    <option value="Basement 2">Basement 2</option>
                  </select>
                </div>

              </div>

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
                  className="save-slot-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update Slot'
                      : 'Save Slot'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  )
}

export default ParkingSlots
