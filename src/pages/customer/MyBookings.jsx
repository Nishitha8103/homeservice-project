import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabase';
import './Customer.css';

const MyBookings = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('worker'); // 'worker' or 'customer'
  const [bookings, setBookings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cancellingId, setCancellingId] = useState(null);
  const [payingId, setPayingId] = useState(null);

  const isValidUUID = (id) => {
    if (!id || typeof id !== 'string') return false;
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(id);
  };

  const fetchBookings = async () => {
    if (!user) return;

    try {
      // Fetch Service Bookings from Local Storage
      const localBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
      const customerLocalBookings = localBookings.filter(b => b.customerId === user.id);

      // Fetch Service Bookings from Supabase
      const { data: supabaseBookings, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('customer_id', user.id);

      if (error) {
        console.error('Error fetching Supabase bookings:', error);
      }

      const mappedSupabaseBookings = (supabaseBookings || []).map(b => {
        // Check if this booking is locally marked as cancelled
        const isLocallyCancelled = customerLocalBookings.find(lb => String(lb.id) === String(b.id) && lb.status === 'cancelled');

        return {
          id: b.id,
          customerId: b.customer_id,
          customerName: b.customer_name,
          workerId: b.worker_id,
          workerName: b.worker_name,
          profession: b.profession,
          serviceDate: b.service_date,
          serviceTime: b.service_time,
          address: b.address,
          description: b.description,
          status: isLocallyCancelled ? 'cancelled' : b.status,
          paymentStatus: b.payment_status,
          amount: b.amount,
          createdAt: b.created_at
        };
      });

      // Merge and Sort (Deduplicate by ID, favoring Supabase data structure but using our mapped status)
      const supabaseIds = new Set(mappedSupabaseBookings.map(b => String(b.id)));
      const filteredLocalBookings = customerLocalBookings.filter(b => {
        const isIdValid = isValidUUID(b.id);
        const inSupabase = supabaseIds.has(String(b.id));

        // If it's already in Supabase, we skip it (we use the Supabase version)
        if (inSupabase) return false;

        // If it's NOT in Supabase but is "accepted" or "paid", it's an invalid/ghost record
        if (!isIdValid && (b.status === 'accepted' || b.status === 'paid' || b.status === 'completed')) {
          console.warn('Filtering out ghost local booking with invalid ID:', b.id);
          return false;
        }

        return true;
      });

      const allMergedBookings = [...filteredLocalBookings, ...mappedSupabaseBookings];
      setBookings(allMergedBookings);

      // Fetch Product Orders from Supabase
      const { data: supabaseOrders, error: ordersError } = await supabase
        .from('orders')
        .select('*')
        .eq('customer_id', user.id);

      if (ordersError) {
        console.error('Error fetching Supabase orders:', ordersError);
      }

      // Fetch Product Orders from Local Storage
      const allLocalOrders = JSON.parse(localStorage.getItem('orders') || '[]');
      const customerLocalOrders = allLocalOrders.filter(o => o.customerId === user.id);

      const mappedSupabaseOrders = (supabaseOrders || []).map(o => {
        // Check if this order is locally marked as cancelled
        const localVersion = customerLocalOrders.find(lo => String(lo.id) === String(o.id));
        const isLocallyCancelled = localVersion && localVersion.status === 'cancelled';

        return {
          id: o.id,
          customerId: o.customer_id,
          customerName: o.customer_name,
          items: o.items,
          shippingInfo: o.shipping_info,
          paymentMethod: o.payment_method,
          total: o.total,
          status: isLocallyCancelled ? 'Cancelled' : (o.status === 'placed' ? 'Placed' : (o.status === 'paid' ? 'Paid' : o.status)),
          shipping_status: localVersion?.shipping_status || o.shipping_status,
          createdAt: o.created_at
        };
      });

      // Merge and Deduplicate Orders
      // We still want to keep purely local orders if they exist (though unlikely for products)
      const supabaseOrderIds = new Set(mappedSupabaseOrders.map(o => String(o.id)));
      const filteredLocalOrders = customerLocalOrders.filter(o => !supabaseOrderIds.has(String(o.id)));

      const allMergedOrders = [...filteredLocalOrders, ...mappedSupabaseOrders];
      setOrders(allMergedOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    } catch (err) {
      console.error('Error in fetchBookings:', err);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [user]);

  const handleCancelBooking = async (booking) => {
    if (!window.confirm(`Are you sure you want to cancel your ${booking.profession} request with ${booking.workerName}?`)) {
      return;
    }

    setCancellingId(booking.id);

    try {
      // 1. Update status in Supabase if ID is valid
      if (isValidUUID(booking.id)) {
        const { error: updateError } = await supabase
          .from('bookings')
          .update({ status: 'cancelled' })
          .eq('id', booking.id);

        if (updateError) console.error('Supabase update error:', updateError);
      } else {
        console.warn('Skipping Supabase update for invalid UUID:', booking.id);
      }

      // 2. Update status in Local Storage (Source of persistent state for customer)
      let localBookings = JSON.parse(localStorage.getItem('bookings') || '[]');

      const existingIndex = localBookings.findIndex(b => String(b.id) === String(booking.id));

      if (existingIndex !== -1) {
        // Update existing entry
        localBookings[existingIndex] = { ...localBookings[existingIndex], status: 'cancelled' };
      } else {
        // Create new entry for persistence
        localBookings.push({
          ...booking,
          id: booking.id, // Keep the same ID
          status: 'cancelled'
        });
      }

      localStorage.setItem('bookings', JSON.stringify(localBookings));

      // 3. Notify Worker
      const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
      const workerNotification = {
        id: Date.now().toString() + '_cancel_notif',
        userId: booking.workerId,
        role: 'worker',
        type: 'booking_cancelled',
        title: 'Booking Cancelled by Customer',
        message: `Customer ${user.username} has cancelled their request for ${booking.profession} service.`,
        createdAt: new Date().toISOString(),
      };
      notifications.push(workerNotification);
      localStorage.setItem('notifications', JSON.stringify(notifications));

      // 4. Update local state immediately for visual feedback
      setBookings(prev => prev.map(b =>
        String(b.id) === String(booking.id) ? { ...b, status: 'cancelled' } : b
      ));

      // 5. Re-fetch to sync completely
      await fetchBookings();

      // 6. Show alert last to not block UI updates
      setTimeout(() => {
        alert('Booking request cancelled successfully.');
      }, 100);

    } catch (err) {
      console.error('Error cancelling booking:', err);
      alert('Failed to cancel booking. Please try again.');
    } finally {
      setCancellingId(null);
    }
  };

  const handlePayment = async (booking) => {
    setPayingId(booking.id);
    try {
      const amountInPaise = Math.round((booking.amount || 359) * 100);

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: amountInPaise,
        currency: 'INR',
        name: "HomeService",
        description: `Payment for ${booking.profession}`,
        handler: async (response) => {
          try {
            // Update Supabase if ID is valid
            if (isValidUUID(booking.id)) {
              const { error: updateError } = await supabase
                .from('bookings')
                .update({
                  status: 'paid',
                  payment_status: 'paid',
                  payment_id: response.razorpay_payment_id
                })
                .eq('id', booking.id);

              if (updateError) throw updateError;
            } else {
              throw new Error(`Invalid Booking ID format: ${booking.id}. This booking may have been created in a previous version and cannot be updated in the cloud. Please contact support or book again.`);
            }

            // Update Local Storage
            const localBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
            const existingIndex = localBookings.findIndex(b => String(b.id) === String(booking.id));

            if (existingIndex !== -1) {
              localBookings[existingIndex] = { ...localBookings[existingIndex], status: 'paid', paymentStatus: 'paid' };
            } else {
              localBookings.push({ ...booking, status: 'paid', paymentStatus: 'paid' });
            }
            localStorage.setItem('bookings', JSON.stringify(localBookings));

            // Notify Worker
            const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
            const workerNotification = {
              id: Date.now().toString() + '_pay_notif',
              userId: booking.workerId,
              role: 'worker',
              title: 'Booking Paid',
              message: `Payment received for ${booking.profession} service from ${user.username}.`,
              createdAt: new Date().toISOString(),
            };
            notifications.push(workerNotification);
            localStorage.setItem('notifications', JSON.stringify(notifications));

            // Update Local State
            setBookings(prev => prev.map(b =>
              String(b.id) === String(booking.id) ? { ...b, status: 'paid', paymentStatus: 'paid' } : b
            ));

            alert('Payment successful!');
            navigate(`/customer/booking-confirmation/${booking.id}`);

          } catch (error) {
            console.error('Error updating booking status:', error);
            alert(`Payment was successful but there was an error updating your booking: ${error.message || 'Please contact support.'}`);
          } finally {
            setPayingId(null);
          }
        },
        prefill: {
          name: user.username,
          email: user.email,
          contact: user.phone || '',
        },
        theme: {
          color: "#316FF6",
        },
        modal: {
          ondismiss: () => {
            setPayingId(null);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (error) {
      console.error('Error initiating payment:', error);
      alert('Error initiating payment. Please try again.');
      setPayingId(null);
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'accepted': return 'status-accepted';
      case 'paid': return 'status-paid';
      case 'rejected': return 'status-rejected';
      case 'completed': return 'status-completed';
      case 'cancelled': return 'status-rejected';
      default: return 'status-pending';
    }
  };

  const getRandomDeliveryDate = (orderDate) => {
    const date = new Date(orderDate);
    date.setDate(date.getDate() + 5);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <Layout>
      <div className="page-background" />
      <div className="my-bookings-page" style={{ position: 'relative', zIndex: 10 }}>
        <h1>My Bookings</h1>

        <div className="bookings-tabs">
          <button
            className={`tab-button ${activeTab === 'worker' ? 'active' : ''}`}
            onClick={() => setActiveTab('worker')}
          >
            Worker Services
          </button>
          <button
            className={`tab-button ${activeTab === 'customer' ? 'active' : ''}`}
            onClick={() => setActiveTab('customer')}
          >
            Customer Orders
          </button>
        </div>

        {activeTab === 'worker' ? (
          bookings.length === 0 ? (
            <div className="no-bookings">
              <p>You have no service bookings yet.</p>
              <button className="btn-primary" onClick={() => navigate('/customer/home')}>
                Book a Service
              </button>
            </div>
          ) : (
            <div className="bookings-list">
              {bookings.map(booking => (
                <div key={booking.id} className="booking-card">
                  <div className="booking-header">
                    <h3>{booking.profession} Service</h3>
                    <span className={`status-badge ${getStatusClass(booking.status)}`}>
                      {booking.status === 'pending' ? 'Pending Approval' :
                        booking.status === 'accepted' ? 'Accepted' :
                          booking.status === 'rejected' ? 'Rejected' :
                            booking.status === 'cancelled' ? 'Cancelled' :
                              booking.status}
                    </span>
                  </div>
                  <div className="booking-details">
                    <p><strong>Worker:</strong> {booking.workerName}</p>
                    <p><strong>Date:</strong> {new Date(booking.serviceDate).toLocaleDateString()}</p>
                    <p><strong>Time:</strong> {booking.serviceTime}</p>
                    <p><strong>Address:</strong> {booking.address}</p>
                    {booking.description && (
                      <p><strong>Description:</strong> {booking.description}</p>
                    )}
                  </div>
                  <div className="booking-actions">
                    <button
                      className="btn-secondary"
                      onClick={() => navigate(`/customer/worker/${booking.workerId}`)}
                    >
                      View Worker Profile
                    </button>
                    {(booking.status === 'pending' || booking.status === 'accepted') && (
                      <button
                        className="btn-cancel"
                        style={{
                          background: 'linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%)',
                          color: 'white',
                          padding: '0.75rem 1.5rem',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '0.95rem',
                          fontWeight: '600',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          marginLeft: '10px',
                          boxShadow: '0 4px 15px rgba(255, 75, 43, 0.4)'
                        }}
                        onClick={() => handleCancelBooking(booking)}
                        disabled={cancellingId === booking.id}
                      >
                        {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Request'}
                      </button>
                    )}
                    {booking.status === 'accepted' && booking.paymentStatus !== 'paid' && (
                      <button
                        className="btn-primary"
                        style={{
                          marginLeft: '10px',
                          padding: '0.75rem 1.5rem',
                          borderRadius: '8px',
                          fontWeight: '600',
                        }}
                        onClick={() => handlePayment(booking)}
                        disabled={payingId === booking.id}
                      >
                        {payingId === booking.id ? 'Processing...' : `Pay Now (₹${booking.amount || 359})`}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="orders-list">
            {orders.flatMap(order =>
              order.items.map(item => (
                <div
                  key={`${order.id}-${item.id}`}
                  className="order-card-horizontal"
                  onClick={() => {
                    if (order.status === 'Placed' || order.status === 'Paid') {
                      navigate(`/customer/order-details/${order.id}/${item.id}`);
                    }
                  }}
                  style={{
                    cursor: (order.status === 'Placed' || order.status === 'Paid') ? 'pointer' : 'default',
                    position: 'relative',
                    zIndex: 50,
                    background: 'white'
                  }}
                >
                  <div className="order-card-left">
                    <div className="order-img-container">
                      <img src={item.image} alt={item.name} className="order-item-img" />
                    </div>
                    <div className="order-item-info">
                      <h3 className="order-item-title">{item.name}</h3>
                    </div>
                  </div>
                  <div className="order-price-container">
                    <p className="order-item-price">₹{item.price}</p>
                  </div>
                  <div className="order-card-right">
                    <div className="order-status-row">
                      <span className={`status-dot ${order.status === 'Cancelled' ? 'dot-red' : 'dot-green'}`}></span>
                      <span className="order-status-text">
                        {order.status === 'Cancelled' || order.shipping_status === 'Cancelled'
                          ? `Cancelled on ${new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
                          : order.shipping_status === 'Delivered'
                            ? `Delivered on ${getRandomDeliveryDate(order.createdAt)}`
                            : `Delivery expected by ${getRandomDeliveryDate(order.createdAt)}`}
                      </span>
                    </div>
                    <p className="order-status-subtext">
                      {order.status === 'Cancelled' || order.shipping_status === 'Cancelled'
                        ? 'Your order was cancelled.'
                        : order.shipping_status === 'Delivered'
                          ? 'Your item has been delivered'
                          : 'Your order has been placed and is being prepared.'}
                    </p>
                    {order.shipping_status === 'Delivered' && (
                      <div className="rate-review-section">
                        <button
                          className="rate-review-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/customer/rate-product/${item.id}`);
                          }}
                        >
                          ★ Rate & Review Product
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default MyBookings;