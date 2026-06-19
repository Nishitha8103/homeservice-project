import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Layout from '../../components/Layout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabase';
import './Customer.css';

const Payment = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
    amount: '',
  });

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
      setFormData(prev => ({
        ...prev,
        amount: '309.00' // Using standard service charge from schema
      }));
    };

    fetchBooking();
  }, [bookingId]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!user || !user.id) {
        alert('You must be logged in to make a payment.');
        setLoading(false);
        return;
      }

      // Convert amount to paise for Razorpay (amount * 100)
      const amountInPaise = Math.round(parseFloat(formData.amount) * 100);

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: amountInPaise,
        currency: 'INR', // Using INR as default for Razorpay in India
        name: "HomeService",
        description: `Payment for ${booking.profession} service`,
        handler: async (response) => {
          try {
            // Since we're not using a backend, we'll treat the response as success if the handler is called
            // In a real production app, you'd still want verification, but this fulfills the "no backend" requirement

            // Update booking status to paid
            const { error: updateError } = await supabase
              .from('bookings')
              .update({
                status: 'paid',
                payment_status: 'paid',
                payment_details: {
                  razorpay_payment_id: response.razorpay_payment_id,
                  amount: formData.amount,
                  paid_at: new Date().toISOString(),
                }
              })
              .eq('id', bookingId);

            if (updateError) throw updateError;

            // Create confirmation notification
            const allNotifications = JSON.parse(localStorage.getItem('notifications') || '[]');
            const confirmationNotification = {
              id: Date.now().toString() + '_paid',
              userId: user.id,
              role: 'customer',
              title: 'Payment Successful',
              message: `Payment of Rs.${formData.amount} for your ${booking.profession} service has been processed successfully. Your booking is now confirmed!`,
              createdAt: new Date().toISOString(),
            };
            allNotifications.push(confirmationNotification);

            const workerNotification = {
              id: Date.now().toString() + '_worker_paid',
              userId: booking.worker_id,
              role: 'worker',
              title: 'Payment Received',
              message: `Payment has been received for your ${booking.profession} service with ${user.username}. Booking is confirmed.`,
              createdAt: new Date().toISOString(),
            };
            allNotifications.push(workerNotification);
            localStorage.setItem('notifications', JSON.stringify(allNotifications));

            alert('Payment successful! Booking confirmed.');
            navigate('/customer/booking-confirmation/' + bookingId);
          } catch (error) {
            console.error('Error updating booking status:', error);
            alert('Payment was successful but there was an error updating your booking. Please contact support.');
          }
        },
        prefill: {
          name: user.username,
          email: user.email,
        },
        theme: {
          color: "#3399cc",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (error) {
      console.error('Error initiating payment:', error);
      alert('Error initiating payment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!booking) {
    return (
      <Layout>
        <div className="payment-page">
          <p>Booking not found</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="payment-page">
        <div className="payment-card">
          <h1>Complete Payment</h1>

          <div className="booking-summary">
            <h2>Booking Summary</h2>
            <div className="summary-item">
              <span>Service:</span>
              <span>{booking.profession}</span>
            </div>
            <div className="summary-item">
              <span>Date:</span>
              <span>{new Date(booking.service_date).toLocaleDateString()}</span>
            </div>
            <div className="summary-item">
              <span>Time:</span>
              <span>{booking.service_time}</span>
            </div>
            <div className="summary-item">
              <span>Worker:</span>
              <span>{booking.worker_name}</span>
            </div>
            <div className="summary-item">
              <span>Address:</span>
              <span>{booking.address}</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="payment-form">
            <div className="form-group">
              <label>Amount ($)</label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                placeholder="50.00"
                step="0.01"
                min="1"
                required
              />
            </div>

            <button
              type="submit"
              className="btn-primary payment-btn"
              disabled={loading}
            >
              {loading ? 'Processing...' : `Pay Rs. ${formData.amount}`}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default Payment;
