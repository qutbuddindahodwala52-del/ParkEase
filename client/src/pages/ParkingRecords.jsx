
import { useEffect, useState } from 'react'
import {
  Plus,
  Search,
  CarFront,
  Clock,
  LogOut,
  X
} from 'lucide-react'

import API from '../services/api'
import './ParkingRecords.css'

function ParkingRecords() {
  const [records, setRecords] = useState([])
  const [locations, setLocations] = useState([])
  const [slots, setSlots] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)

  const [formData, setFormData] = useState({
    vehicleNumber: '',
    location: '',
    slot: ''
  })

  const fetchData = async () => {
    try {
      const [recordsRes, locationsRes, slotsRes] =
        await Promise.all([
          API.get('/parking-records'),
          API.get('/locations'),
          API.get('/parking-slots')
        ])

      setRecords(recordsRes.data)
      setLocations(locationsRes.data)
      setSlots(slotsRes.data)
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to load parking records'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'location' ? { slot: '' } : {})
    }))
  }

  const openForm = () => {
    setFormData({
      vehicleNumber: '',
      location: '',
      slot: ''
    })

    setError('')
    setShowForm(true)
  }

  
const handleEntry = async (e) => {
  e.preventDefault()
  setSaving(true)
  setError('')

  try {
    const vehicle = await API.get('/vehicles')

    const selectedVehicle = vehicle.data.find(
      (item) =>
        item.vehicleNumber.toLowerCase() ===
        formData.vehicleNumber.trim().toLowerCase() &&
        item.location?._id === formData.location
    )

    if (!selectedVehicle) {
      setError('Vehicle not found at this location. Please register it first.')
      return
    }

    await API.post('/parking-records/entry', {
      vehicleId: selectedVehicle._id,
      slotId: formData.slot
    })

    setShowForm(false)
    await fetchData()
  } catch (error) {
    setError(
      error.response?.data?.message ||
      'Unable to register vehicle entry'
    )
  } finally {
    setSaving(false)
  }
}


  const handleExit = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to mark this vehicle as exited?'
    )

    if (!confirmed) return

    try {
      await API.put(`/parking-records/${id}/exit`)
      await fetchData()
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to process vehicle exit'
      )
    }
  }

  const availableSlots = slots.filter((slot) => {
    const locationId =
      typeof slot.location === 'object'
        ? slot.location?._id
        : slot.location

    return (
      locationId === formData.location &&
      slot.status === 'Available'
    )
  })

  const filteredRecords = records.filter((record) =>
    record.vehicle?.vehicleNumber
      ?.toLowerCase()
      .includes(search.toLowerCase())
  )

  const activeCount = records.filter(
    (record) => record.status === 'Active'
  ).length

  const completedCount = records.filter(
    (record) => record.status === 'Completed'
  ).length

  if (loading) {
    return <div className="parking-records-loading">Loading parking records...</div>
  }

  return (
    <div className="parking-records-page">

      <div className="parking-records-header">
        <div>
          <h1>Parking Records</h1>
          <p>Manage vehicle entry, exit and parking activity.</p>
        </div>

        <button
          className="parking-entry-btn"
          onClick={openForm}
        >
          <Plus size={18} />
          Vehicle Entry
        </button>
      </div>

      {error && (
        <div className="parking-records-error">
          {error}
        </div>
      )}

      <div className="parking-records-stats">

        <div className="parking-record-stat">
          <span>Active Parking</span>
          <h2>{activeCount}</h2>
          <CarFront size={22} />
        </div>

        <div className="parking-record-stat">
          <span>Completed Records</span>
          <h2>{completedCount}</h2>
          <Clock size={22} />
        </div>

        <div className="parking-record-stat">
          <span>Total Records</span>
          <h2>{records.length}</h2>
          <LogOut size={22} />
        </div>

      </div>

      <div className="parking-records-content">

        <div className="parking-records-toolbar">
          <h2>All Parking Records</h2>

          <div className="parking-record-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search vehicle number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="parking-records-table-wrapper">
          <table className="parking-records-table">
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Location</th>
                <th>Slot</th>
                <th>Entry Time</th>
                <th>Exit Time</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredRecords.length > 0 ? (
                filteredRecords.map((record) => (
                  <tr key={record._id}>
                    <td>
                      <strong>
                        {record.vehicle?.vehicleNumber || 'N/A'}
                      </strong>
                    </td>

                    <td>
                      {record.location?.name || 'N/A'}
                    </td>

                    <td>
                      {record.slot?.slotNumber || 'N/A'}
                    </td>

                    <td>
                      {new Date(record.entryTime).toLocaleString()}
                    </td>

                    <td>
                      {record.exitTime
                        ? new Date(record.exitTime).toLocaleString()
                        : '-'}
                    </td>

                    <td>₹{record.totalAmount || 0}</td>

                    <td>
                      <span
                        className={`parking-record-status ${
                          record.status?.toLowerCase()
                        }`}
                      >
                        {record.status}
                      </span>
                    </td>

                    <td>
                      {record.status === 'Active' ? (
                        <button
                          className="parking-exit-btn"
                          onClick={() => handleExit(record._id)}
                        >
                          <LogOut size={15} />
                          Exit
                        </button>
                      ) : (
                        <span className="parking-no-action">-</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="parking-record-empty">
                    No parking records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {showForm && (
        <div className="parking-record-modal-overlay">
          <div className="parking-record-modal">

            <div className="parking-record-modal-header">
              <div>
                <h2>Vehicle Entry</h2>
                <p>Register a vehicle entering the parking area.</p>
              </div>

              <button
                className="parking-record-close"
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEntry}>

              <div className="parking-record-form-group">
                <label>Vehicle Number</label>
                <input
                  type="text"
                  name="vehicleNumber"
                  placeholder="Enter vehicle number"
                  value={formData.vehicleNumber}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="parking-record-form-group">
                <label>Parking Location</label>
                <select
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select location</option>

                  {locations.map((location) => (
                    <option
                      key={location._id}
                      value={location._id}
                    >
                      {location.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="parking-record-form-group">
                <label>Parking Slot</label>
                <select
                  name="slot"
                  value={formData.slot}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select available slot</option>

                  {availableSlots.map((slot) => (
                    <option key={slot._id} value={slot._id}>
                      {slot.slotNumber} - {slot.vehicleType}
                    </option>
                  ))}
                </select>
              </div>

              {formData.location && availableSlots.length === 0 && (
                <p className="parking-no-slots">
                  No available slots at this location.
                </p>
              )}

              <div className="parking-record-form-actions">
                <button
                  type="button"
                  className="parking-record-cancel"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="parking-entry-submit"
                  disabled={saving || availableSlots.length === 0}
                >
                  {saving ? 'Saving...' : 'Confirm Entry'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  )
}

export default ParkingRecords
