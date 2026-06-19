import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabase';
import './Worker.css';

const WorkerBookings = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('all');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectingBookingId, setRejectingBookingId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const fetchBookings = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('worker_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching worker bookings:', error);
      return;
    }

    setBookings(data || []);
  };

  useEffect(() => {
    fetchBookings();

    const channel = supabase.channel('worker-bookings')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings', filter: `worker_id=eq.${user?.id}` }, () => {
        fetchBookings();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const handleAccept = async (bookingId) => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status: 'accepted' })
        .eq('id', bookingId);

      if (error) throw error;

      // The real-time listener will trigger fetchBookings(), but let's update locally for snappiness
      setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'accepted' } : b));

      const booking = bookings.find(b => b.id === bookingId);
      if (booking) {
        const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
        const customerNotification = {
          id: Date.now().toString() + '_accept_notif',
          userId: booking.customer_id || booking.customerId,
          role: 'customer',
          title: 'Booking Accepted',
          message: `${user.username} has accepted your booking request for ${booking.profession} service on ${new Date(booking.service_date || booking.serviceDate).toLocaleDateString()}`,
          createdAt: new Date().toISOString(),
        };
        notifications.push(customerNotification);
        localStorage.setItem('notifications', JSON.stringify(notifications));
      }
    } catch (err) {
      console.error('Error accepting booking:', err);
      alert('Failed to accept booking. Please try again.');
    }
  };

  const handleRejectClick = (bookingId) => {
    setRejectingBookingId(bookingId);
    setRejectionReason('');
    setShowRejectModal(true);
  };

  const handleRejectConfirm = async () => {
    if (!rejectionReason.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }

    try {
      const { error } = await supabase
        .from('bookings')
        .update({
          status: 'rejected',
          rejection_reason: rejectionReason.trim()
        })
        .eq('id', rejectingBookingId);

      if (error) throw error;

      setBookings(prev => prev.map(b => b.id === rejectingBookingId ? { ...b, status: 'rejected', rejection_reason: rejectionReason.trim() } : b));

      const booking = bookings.find(b => b.id === rejectingBookingId);
      if (booking) {
        const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
        const customerNotification = {
          id: Date.now().toString() + '_reject_notif',
          userId: booking.customer_id || booking.customerId,
          role: 'customer',
          title: 'Booking Rejected',
          message: `${user.username} has rejected your booking request for ${booking.profession} service on ${new Date(booking.service_date || booking.serviceDate).toLocaleDateString()}. Reason: ${rejectionReason.trim()}`,
          createdAt: new Date().toISOString(),
        };
        notifications.push(customerNotification);
        localStorage.setItem('notifications', JSON.stringify(notifications));
      }

      setShowRejectModal(false);
      setRejectingBookingId(null);
      setRejectionReason('');
    } catch (err) {
      console.error('Error rejecting booking:', err);
      alert('Failed to reject booking. Please try again.');
    }
  };

  const handleRejectCancel = () => {
    setShowRejectModal(false);
    setRejectingBookingId(null);
    setRejectionReason('');
  };

  const filteredBookings = bookings.filter(booking => {
    return filter === 'all' || booking.status === filter;
  });

  const getStatusClass = (status) => {
    switch (status) {
      case 'accepted':
        return 'status-accepted';
      case 'rejected':
        return 'status-rejected';
      case 'completed':
        return 'status-completed';
      default:
        return 'status-pending';
    }
  };

  return (
    <Layout>
      <div className="worker-bookings-page">
        <h1>My Bookings</h1>

        <div className="bookings-filters">
          <div className="filter-buttons">
            <button
              className={filter === 'all' ? 'btn-filter active' : 'btn-filter'}
              onClick={() => setFilter('all')}
            >
              All
            </button>
            <button
              className={filter === 'pending' ? 'btn-filter active' : 'btn-filter'}
              onClick={() => setFilter('pending')}
            >
              Pending
            </button>
            <button
              className={filter === 'accepted' ? 'btn-filter active' : 'btn-filter'}
              onClick={() => setFilter('accepted')}
            >
              Accepted
            </button>

            <button
              className={filter === 'rejected' ? 'btn-filter active' : 'btn-filter'}
              onClick={() => setFilter('rejected')}
            >
              Rejected
            </button>
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="no-bookings">
            <p>No bookings found.</p>
          </div>
        ) : (
          <div className="bookings-list">
            {filteredBookings.map(booking => (
              <div key={booking.id} className="booking-card">
                <div className="booking-header">
                  <h3>{booking.profession} Service</h3>
                  <span className={`status-badge ${getStatusClass(booking.status)}`}>
                    {booking.status}
                  </span>
                </div>
                <div className="booking-details">
                  <p><strong>Customer:</strong> {booking.customer_name}</p>
                  <p><strong>Contact:</strong> {booking.customer_phone}</p>
                  <p><strong>Date:</strong> {new Date(booking.service_date).toLocaleDateString()}</p>
                  <p><strong>Time:</strong> {booking.service_time}</p>
                  <p><strong>Address:</strong> {booking.address}</p>
                  {booking.description && (
                    <p><strong>Required Services:</strong> {booking.description}</p>
                  )}
                  {booking.status === 'rejected' && booking.rejection_reason && (
                    <p><strong>Rejection Reason:</strong> <span style={{ color: '#f44336' }}>{booking.rejection_reason}</span></p>
                  )}
                </div>
                {booking.status === 'pending' && (
                  <div className="booking-actions">
                    <button
                      className="btn-success"
                      onClick={() => handleAccept(booking.id)}
                    >
                      Accept Job
                    </button>
                    <button
                      className="btn-danger"
                      onClick={() => handleRejectClick(booking.id)}
                    >
                      Reject Job
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {showRejectModal && (
          <div className="modal-overlay" onClick={handleRejectCancel}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>Reject Job</h2>
              <p style={{ marginBottom: '1rem', color: '#666' }}>
                Please provide a reason for rejecting this job. This reason will be shared with the customer.
              </p>
              <div className="form-group">
                <label htmlFor="rejectionReason" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#333' }}>
                  Rejection Reason <span style={{ color: '#f44336' }}>*</span>
                </label>
                <textarea
                  id="rejectionReason"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Enter the reason for rejecting this job..."
                  rows="4"
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '2px solid #e0e0e0',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit',
                    resize: 'vertical'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#667eea'}
                  onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-danger"
                  onClick={handleRejectConfirm}
                >
                  Confirm Rejection
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleRejectCancel}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default WorkerBookings;

