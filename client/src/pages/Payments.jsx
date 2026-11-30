
import { useEffect, useState } from 'react'
import {
  Plus,
  Search,
  CreditCard,
  Wallet,
  X,
  CalendarDays
} from 'lucide-react'

import API from '../services/api'
import './Payments.css'

function Payments() {
  const [payments, setPayments] = useState([])
  const [bookings, setBookings] = useState([])
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)

  const [formData, setFormData] = useState({
    paymentFor: 'Parking Record',
    referenceId: '',
    paymentMethod: 'Cash',
    transactionId: ''
  })

  const fetchData = async () => {
    try {
      const [paymentsRes, bookingsRes, recordsRes] =
        await Promise.all([
          API.get('/payments'),
          API.get('/bookings'),
          API.get('/parking-records')
        ])

      setPayments(paymentsRes.data)
      setBookings(bookingsRes.data)
      setRecords(recordsRes.data)
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to load payment data'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const openForm = () => {
    setFormData({
      paymentFor: 'Parking Record',
      referenceId: '',
      paymentMethod: 'Cash',
      transactionId: ''
    })

    setError('')
    setShowForm(true)
  }

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'paymentFor' ? { referenceId: '' } : {})
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      const paymentData = {
        paymentMethod: formData.paymentMethod,
        transactionId: formData.transactionId
      }

      if (formData.paymentFor === 'Booking') {
        paymentData.bookingId = formData.referenceId
      } else {
        paymentData.parkingRecordId = formData.referenceId
      }

      await API.post('/payments', paymentData)

      setShowForm(false)
      await fetchData()
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to create payment'
      )
    } finally {
      setSaving(false)
    }
  }

  const updateStatus = async (id, status) => {
    try {
      await API.put(`/payments/${id}/status`, { status })
      await fetchData()
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to update payment'
      )
    }
  }

  const availableReferences =
    formData.paymentFor === 'Booking'
      ? bookings.filter((item) =>
          ['Pending', 'Confirmed'].includes(item.status)
        )
      : records.filter((item) =>
          item.status === 'Completed' &&
          item.paymentStatus !== 'Paid'
        )

  const filteredPayments = payments.filter((payment) => {
    const searchText = search.toLowerCase()

    return (
      payment._id.toLowerCase().includes(searchText) ||
      payment.paymentMethod.toLowerCase().includes(searchText) ||
      payment.status.toLowerCase().includes(searchText) ||
      payment.location?.name?.toLowerCase().includes(searchText)
    )
  })

  const totalAmount = payments
    .filter((item) => item.status === 'Completed')
    .reduce((sum, item) => sum + item.amount, 0)

  const pendingAmount = payments
    .filter((item) => item.status === 'Pending')
    .reduce((sum, item) => sum + item.amount, 0)

  const completedCount = payments.filter(
    (item) => item.status === 'Completed'
  ).length

  if (loading) {
    return <div className="payments-loading">Loading payments...</div>
  }

  return (
    <div className="payments-page">

      <div className="payments-header">
        <div>
          <h1>Payments</h1>
          <p>Manage parking payments and transaction history.</p>
        </div>

        <button className="payment-add-btn" onClick={openForm}>
          <Plus size={18} />
          Create Payment
        </button>
      </div>

      {error && (
        <div className="payments-error">{error}</div>
      )}

      <div className="payments-stats">

        <div className="payment-stat-card">
          <span>Total Collected</span>
          <h2>₹{totalAmount}</h2>
          <Wallet size={23} />
        </div>

        <div className="payment-stat-card">
          <span>Pending Amount</span>
          <h2>₹{pendingAmount}</h2>
          <CreditCard size={23} />
        </div>

        <div className="payment-stat-card">
          <span>Completed Payments</span>
          <h2>{completedCount}</h2>
          <CalendarDays size={23} />
        </div>

      </div>

      <div className="payments-content">

        <div className="payments-toolbar">
          <h2>Payment History</h2>

          <div className="payments-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search payments..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="payments-table-wrapper">
          <table className="payments-table">
            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Location</th>
                <th>Reference</th>
                <th>Method</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredPayments.length > 0 ? (
                filteredPayments.map((payment) => (
                  <tr key={payment._id}>
                    <td>
                      <strong>{payment._id.slice(-8).toUpperCase()}</strong>
                    </td>

                    <td>{payment.location?.name || 'N/A'}</td>

                    <td>
                      {payment.booking
                        ? 'Booking'
                        : payment.parkingRecord
                          ? 'Parking Record'
                          : 'N/A'}
                    </td>

                    <td>{payment.paymentMethod}</td>

                    <td>₹{payment.amount}</td>

                    <td>
                      {new Date(payment.createdAt || payment.paymentDate).toLocaleDateString()}
                    </td>

                    <td>
                      <span className={`payment-status ${payment.status.toLowerCase()}`}>
                        {payment.status}
                      </span>
                    </td>

                    <td>
                      {payment.status === 'Pending' ? (
                        <div className="payment-actions">
                          <button
                            className="payment-complete-btn"
                            onClick={() => updateStatus(payment._id, 'Completed')}
                          >
                            Complete
                          </button>

                          <button
                            className="payment-fail-btn"
                            onClick={() => updateStatus(payment._id, 'Failed')}
                          >
                            Fail
                          </button>
                        </div>
                      ) : (
                        <span className="payment-no-action">-</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="payment-empty">
                    No payments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {showForm && (
        <div className="payment-modal-overlay">
          <div className="payment-modal">

            <div className="payment-modal-header">
              <div>
                <h2>Create Payment</h2>
                <p>Register a parking payment.</p>
              </div>

              <button
                className="payment-close-btn"
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="payment-form-group">
                <label>Payment For</label>

                <select
                  name="paymentFor"
                  value={formData.paymentFor}
                  onChange={handleChange}
                >
                  <option value="Parking Record">Parking Record</option>
                  <option value="Booking">Booking</option>
                </select>
              </div>

              <div className="payment-form-group">
                <label>
                  {formData.paymentFor === 'Booking'
                    ? 'Select Booking'
                    : 'Select Parking Record'}
                </label>

                <select
                  name="referenceId"
                  value={formData.referenceId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select reference</option>

                  {availableReferences.map((item) => (
                    <option key={item._id} value={item._id}>
                      {formData.paymentFor === 'Booking'
                        ? `${item.customerName} - ${item.vehicleNumber} - ₹${item.amount}`
                        : `${item.vehicle?.vehicleNumber} - ₹${item.totalAmount}`}
                    </option>
                  ))}
                </select>
              </div>

              {availableReferences.length === 0 && (
                <p className="payment-no-reference">
                  No eligible records available for payment.
                </p>
              )}

              <div className="payment-form-group">
                <label>Payment Method</label>

                <select
                  name="paymentMethod"
                  value={formData.paymentMethod}
                  onChange={handleChange}
                >
                  <option value="Cash">Cash</option>
                  <option value="Card">Card</option>
                  <option value="UPI">UPI</option>
                </select>
              </div>

              <div className="payment-form-group">
                <label>Transaction ID (Optional)</label>

                <input
                  type="text"
                  name="transactionId"
                  placeholder="Enter transaction ID"
                  value={formData.transactionId}
                  onChange={handleChange}
                />
              </div>

              <div className="payment-form-actions">
                <button
                  type="button"
                  className="payment-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="payment-submit-btn"
                  disabled={saving || availableReferences.length === 0}
                >
                  {saving ? 'Saving...' : 'Create Payment'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  )
}

export default Payments
