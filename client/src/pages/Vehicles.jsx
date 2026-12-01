
import { useEffect, useState } from 'react'

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  CarFront,
  Bike,
  X
} from 'lucide-react'

import API from '../services/api'
import { useAuth } from '../context/AuthContext'
import './Vehicles.css'

function Vehicles() {
  const { user } = useAuth()

  const isAdminOrManager = ['admin', 'manager'].includes(user?.role)

  const [vehicles, setVehicles] = useState([])
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const [formData, setFormData] = useState({
    vehicleNumber: '',
    vehicleType: 'Car',
    ownerName: '',
    phone: '',
    location: ''
  })

  // Fetch vehicles and locations
  const fetchData = async () => {
    try {
      const [vehicleResponse, locationResponse] = await Promise.all([
        API.get('/vehicles'),
        API.get('/locations')
      ])

      setVehicles(vehicleResponse.data)
      setLocations(locationResponse.data)
      setError('')
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to load vehicles'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Handle form input
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  // Open add form
  const openAddForm = () => {
    setEditingId(null)

    setFormData({
      vehicleNumber: '',
      vehicleType: 'Car',
      ownerName: '',
      phone: '',
      location: ''
    })

    setShowForm(true)
  }

  // Open edit form
  const openEditForm = (vehicle) => {
    setEditingId(vehicle._id)

    setFormData({
      vehicleNumber: vehicle.vehicleNumber,
      vehicleType: vehicle.vehicleType,
      ownerName: vehicle.ownerName,
      phone: vehicle.phone,
      location: vehicle.location?._id || ''
    })

    setShowForm(true)
  }

  // Add or update vehicle
  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      if (editingId) {
        await API.put(`/vehicles/${editingId}`, formData)
      } else {
        await API.post('/vehicles', formData)
      }

      setShowForm(false)
      setEditingId(null)

      await fetchData()
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to save vehicle'
      )
    } finally {
      setSaving(false)
    }
  }

  // Delete vehicle
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this vehicle?'
    )

    if (!confirmed) return

    try {
      await API.delete(`/vehicles/${id}`)
      await fetchData()
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to delete vehicle'
      )
    }
  }

  // Search vehicles
  const filteredVehicles = vehicles.filter((vehicle) =>
    `${vehicle.vehicleNumber} ${vehicle.ownerName} ${vehicle.vehicleType}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div className="vehicles-page">

      {/* Page Heading */}
      <div className="page-heading">
        <div>
          <h1>Vehicles</h1>
          <p>Manage registered vehicles across your parking locations.</p>
        </div>

        {/* All roles can add vehicles */}
        {user && (
          <button
            className="add-vehicle-button"
            onClick={openAddForm}
          >
            <Plus size={18} />
            Add Vehicle
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="vehicles-toolbar">
        <div className="vehicles-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search vehicle number or owner..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="vehicles-count">
          Total Vehicles: <strong>{vehicles.length}</strong>
        </div>
      </div>

      {error && (
        <p className="vehicles-error">{error}</p>
      )}

      {/* Vehicles List */}
      {loading ? (
        <p className="vehicles-message">Loading vehicles...</p>
      ) : filteredVehicles.length === 0 ? (
        <div className="vehicles-empty">
          <CarFront size={42} />
          <h3>No vehicles found</h3>
          <p>Add your first vehicle to get started.</p>
        </div>
      ) : (
        <div className="vehicles-grid">
          {filteredVehicles.map((vehicle) => (
            <div className="vehicle-card" key={vehicle._id}>

              <div className="vehicle-card-top">
                <div className="vehicle-icon">
                  {vehicle.vehicleType === 'Bike' ? (
                    <Bike size={24} />
                  ) : (
                    <CarFront size={24} />
                  )}
                </div>

                <span className={`vehicle-type ${vehicle.vehicleType.toLowerCase()}`}>
                  {vehicle.vehicleType}
                </span>
              </div>

              <h2>{vehicle.vehicleNumber}</h2>

              <div className="vehicle-details">
                <span>Owner Name</span>
                <strong>{vehicle.ownerName}</strong>
              </div>

              <div className="vehicle-details">
                <span>Phone</span>
                <strong>{vehicle.phone}</strong>
              </div>

              <div className="vehicle-details">
                <span>Location</span>
                <strong>
                  {vehicle.location?.name || 'Unknown Location'}
                </strong>
              </div>

              {/* Only Admin and Manager can edit/delete */}
              {isAdminOrManager && (
                <div className="vehicle-actions">
                  <button onClick={() => openEditForm(vehicle)}>
                    <Pencil size={16} />
                    Edit
                  </button>

                  <button
                    className="delete-vehicle-button"
                    onClick={() => handleDelete(vehicle._id)}
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              )}

            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="modal-overlay">
          <div className="vehicle-modal">

            <div className="modal-header">
              <div>
                <h2>
                  {editingId ? 'Edit Vehicle' : 'Add Vehicle'}
                </h2>
                <p>Enter vehicle and owner details below.</p>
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
                <label>Vehicle Number</label>

                <input
                  type="text"
                  name="vehicleNumber"
                  placeholder="Example: TN01AB1234"
                  value={formData.vehicleNumber}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="modal-form-group">
                <label>Owner Name</label>

                <input
                  type="text"
                  name="ownerName"
                  placeholder="Enter owner name"
                  value={formData.ownerName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="modal-form-group">
                <label>Phone Number</label>

                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter phone number"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="modal-form-row">

                <div className="modal-form-group">
                  <label>Vehicle Type</label>

                  <select
                    name="vehicleType"
                    value={formData.vehicleType}
                    onChange={handleChange}
                  >
                    <option value="Car">Car</option>
                    <option value="Bike">Bike</option>
                  </select>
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
                      <option
                        key={location._id}
                        value={location._id}
                      >
                        {location.name}
                      </option>
                    ))}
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
                  className="save-vehicle-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update Vehicle'
                      : 'Save Vehicle'}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  )
}

export default Vehicles
