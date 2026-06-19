import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { supabase } from '../../supabase';
import './Customer.css';

const BookingConfirmation = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    const fetchBooking = async () => {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('id', bookingId)
        .single();

      if (error) {
        console.error('Error fetching booking:', error);
        return;
      }
      setBooking(data);
    };

    fetchBooking();
  }, [bookingId]);

  if (!booking) {
    return (
      <Layout>
        <div className="booking-confirmation-page">
          <p>Booking not found</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="page-background" />
      <div className="booking-confirmation-page">
        <div className="confirmation-card">
          <div className="success-icon">✓</div>
          <h1>Booking Confirmed!</h1>
          <p className="confirmation-message">
            Your service booking has been successfully confirmed.
          </p>

          <div className="booking-details">
            <h2>Booking Details</h2>
            <div className="detail-item">
              <span className="detail-label">Booking ID:</span>
              <span className="detail-value">{booking.id}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Worker:</span>
              <span className="detail-value">{booking.worker_name}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Profession:</span>
              <span className="detail-value">{booking.profession}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Service Date:</span>
              <span className="detail-value">{new Date(booking.service_date).toLocaleDateString()}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Service Time:</span>
              <span className="detail-value">{booking.service_time}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Address:</span>
              <span className="detail-value">{booking.address}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Status:</span>
              <span className={`detail-value ${booking.status === 'accepted' ? 'status-accepted' : booking.status === 'rejected' ? 'status-rejected' : 'status-pending'}`}>
                {booking.status === 'pending' ? 'Pending Worker Approval' : booking.status === 'accepted' ? 'Accepted' : booking.status === 'rejected' ? 'Rejected' : booking.status}
              </span>
            </div>
          </div>

          <div className="confirmation-actions">
            <button
              className="btn-primary"
              onClick={() => navigate('/customer/my-bookings')}
            >
              View My Bookings
            </button>
            <button
              className="btn-secondary"
              onClick={() => navigate('/customer/home')}
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default BookingConfirmation;

