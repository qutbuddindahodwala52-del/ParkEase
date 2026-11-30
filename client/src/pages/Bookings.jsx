
import { useEffect, useState } from 'react'

import {
  Plus,
  Search,
  CalendarDays,
  Clock,
  MapPin,
  Pencil,
  X,
  CarFront
} from 'lucide-react'

import API from '../services/api'
import './Bookings.css'

function Bookings() {
  const [bookings, setBookings] = useState([])
  const [locations, setLocations] = useState([])
  const [slots, setSlots] = useState([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)

  const [formData, setFormData] = useState({
    customerName: '',
    phone: '',
    vehicleNumber: '',
    vehicleType: 'Car',
    location: '',
    slot: '',
    bookingDate: '',
    startTime: '',
    endTime: ''
  })

  const fetchData = async () => {
    try {
      const [bookingResponse, locationResponse, slotResponse] =
        await Promise.all([
          API.get('/bookings'),
          API.get('/locations'),
          API.get('/parking-slots')
        ])

      setBookings(bookingResponse.data)
      setLocations(locationResponse.data)
      setSlots(slotResponse.data)
      setError('')
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to load bookings'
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
      customerName: '',
      phone: '',
      vehicleNumber: '',
      vehicleType: 'Car',
      location: '',
      slot: '',
      bookingDate: '',
      startTime: '',
      endTime: ''
    })

    setShowForm(true)
  }


const handleSubmit = async (e) => {
  e.preventDefault()
  setSaving(true)
  setError('')

  try {
    const bookingData = {
      ...formData,
      locationId: formData.location,
      slotId: formData.slot
    }

    await API.post('/bookings', bookingData)

    setShowForm(false)
    await fetchData()
  } catch (error) {
    setError(
      error.response?.data?.message ||
      'Unable to create booking'
    )
  } finally {
    setSaving(false)
  }
}


  const updateStatus = async (id, status) => {
    try {
      await API.put(`/bookings/${id}/status`, { status })
      await fetchData()
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to update booking'
      )
    }
  }

  const availableSlots = slots.filter((slot) => {
    const compatible =
      slot.vehicleType === 'Both' ||
      slot.vehicleType === formData.vehicleType

    return (
      slot.location?._id === formData.location &&
      slot.status === 'Available' &&
      compatible
    )
  })

  const filteredBookings = bookings.filter((booking) =>
    `${booking.customerName} ${booking.vehicleNumber} ${booking.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const getStatusClass = (status) => {
    return status.toLowerCase().replace(' ', '-')
  }

  return (
    <div className="bookings-page">

      <div className="page-heading">
        <div>
          <h1>Bookings</h1>
          <p>Manage advance parking reservations.</p>
        </div>

        <button className="add-booking-button" onClick={openForm}>
          <Plus size={18} />
          New Booking
        </button>
      </div>

      <div className="booking-toolbar">

        <div className="booking-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search customer or vehicle..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="booking-count">
          Total Bookings: <strong>{bookings.length}</strong>
        </div>

      </div>

      {error && <p className="booking-error">{error}</p>}

      {loading ? (
        <p className="booking-message">Loading bookings...</p>
      ) : filteredBookings.length === 0 ? (
        <div className="booking-empty">
          <CalendarDays size={42} />
          <h3>No bookings found</h3>
          <p>Create your first parking reservation.</p>
        </div>
      ) : (
        <div className="booking-table-wrapper">

          <table className="booking-table">

            <thead>
              <tr>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Location</th>
                <th>Date & Time</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredBookings.map((booking) => (
                <tr key={booking._id}>

                  <td>
                    <div className="booking-customer">
                      <strong>{booking.customerName}</strong>
                      <span>{booking.phone}</span>
                    </div>
                  </td>

                  <td>
                    <div className="booking-vehicle">
                      <CarFront size={17} />
                      <div>
                        <strong>{booking.vehicleNumber}</strong>
                        <span>{booking.vehicleType}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div className="booking-location">
                      <MapPin size={15} />
                      {booking.location?.name || 'Unknown'}
                    </div>
                    <span className="booking-slot">
                      Slot: {booking.slot?.slotNumber || 'N/A'}
                    </span>
                  </td>

                  <td>
                    <div className="booking-date">
                      <CalendarDays size={15} />
                      {new Date(booking.bookingDate).toLocaleDateString()}
                    </div>

                    <div className="booking-time">
                      <Clock size={15} />
                      {booking.startTime} - {booking.endTime}
                    </div>
                  </td>

                  <td className="booking-amount">
                    ₹{booking.amount}
                  </td>

                  <td>
                    <span className={`booking-status ${getStatusClass(booking.status)}`}>
                      {booking.status}
                    </span>
                  </td>

                  <td>
                    {['Pending', 'Confirmed'].includes(booking.status) ? (
                      <select
                        className="booking-status-select"
                        value={booking.status}
                        onChange={(e) =>
                          updateStatus(booking._id, e.target.value)
                        }
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    ) : (
                      <span className="booking-no-action">—</span>
                    )}
                  </td>

                </tr>
              ))}
            </tbody>

          </table>

        </div>
      )}

      {showForm && (
        <div className="modal-overlay">

          <div className="booking-modal">

            <div className="modal-header">
              <div>
                <h2>Create Booking</h2>
                <p>Enter customer and reservation details.</p>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="booking-form-section">
                <h3>Customer Details</h3>

                <div className="modal-form-group">
                  <label>Customer Name</label>
                  <input
                    type="text"
                    name="customerName"
                    value={formData.customerName}
                    onChange={handleChange}
                    placeholder="Enter customer name"
                    required
                  />
                </div>

                <div className="modal-form-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    required
                  />
                </div>
              </div>

              <div className="booking-form-section">
                <h3>Vehicle Details</h3>

                <div className="modal-form-group">
                  <label>Vehicle Number</label>
                  <input
                    type="text"
                    name="vehicleNumber"
                    value={formData.vehicleNumber}
                    onChange={handleChange}
                    placeholder="Example: TN01AB1234"
                    required
                  />
                </div>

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
              </div>

              <div className="booking-form-section">
                <h3>Reservation Details</h3>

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

                <div className="modal-form-group">
                  <label>Parking Slot</label>
                  <select
                    name="slot"
                    value={formData.slot}
                    onChange={handleChange}
                    required
                    disabled={!formData.location}
                  >
                    <option value="">Select Available Slot</option>

                    {availableSlots.map((slot) => (
                      <option key={slot._id} value={slot._id}>
                        {slot.slotNumber} - {slot.floor}
                      </option>
                    ))}
                  </select>

                  {formData.location && availableSlots.length === 0 && (
                    <small className="no-slots-message">
                      No compatible available slots at this location.
                    </small>
                  )}
                </div>

                <div className="modal-form-group">
                  <label>Booking Date</label>
                  <input
                    type="date"
                    name="bookingDate"
                    value={formData.bookingDate}
                    onChange={handleChange}
                    min={new Date().toLocaleDateString('en-CA')}
                    required
                  />
                </div>

                <div className="modal-form-row">

                  <div className="modal-form-group">
                    <label>Start Time</label>
                    <input
                      type="time"
                      name="startTime"
                      value={formData.startTime}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="modal-form-group">
                    <label>End Time</label>
                    <input
                      type="time"
                      name="endTime"
                      value={formData.endTime}
                      onChange={handleChange}
                      required
                    />
                  </div>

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
                  className="save-booking-button"
                  disabled={saving || availableSlots.length === 0}
                >
                  {saving ? 'Saving...' : 'Create Booking'}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  )
}

export default Bookings
