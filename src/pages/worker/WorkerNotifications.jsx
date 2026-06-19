import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabase';
import './Worker.css';
import './WorkerNotifications.css';

const WorkerNotifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);



  useEffect(() => {
    const fetchNotifications = async () => {
      // 1. Get local notifications
      const allLocalNotifications = JSON.parse(localStorage.getItem('notifications') || '[]');
      const workerLocalNotifications = allLocalNotifications.filter(
        n => n.userId === user?.id && n.role === 'worker'
      );

      // 2. Fetch pending bookings from Supabase to "auto-generate" notifications
      if (user?.id) {
        try {
          const { data: pendingBookings, error } = await supabase
            .from('bookings')
            .select('*')
            .eq('worker_id', user.id)
            .eq('status', 'pending');

          if (!error && pendingBookings) {
            const derivedNotifications = pendingBookings.map(b => ({
              id: `booking_${b.id}`,
              bookingId: b.id, // Keep ID for actions
              customerId: b.customer_id,
              title: 'New Booking Request',
              message: `You have a new service request from ${b.customer_name} for ${b.profession} on ${new Date(b.service_date).toLocaleDateString()} at ${b.service_time}`,
              createdAt: b.created_at,
              role: 'worker',
              isDerived: true // Flag to distinguish from localStorage ones
            }));

            // Merge and deduplicate (favoring derived Supabase ones for accuracy)
            const combined = [...workerLocalNotifications];
            derivedNotifications.forEach(dn => {
              // Simple check: if a local notification has similar message or link, we might skip, 
              // but it's cleaner to just show both or favor DB. 
              // Actually, most local ones for "New Booking Request" probably have different IDs. 
              // I'll just add them.
              if (!combined.some(cn => cn.bookingId === dn.bookingId)) {
                combined.push(dn);
              }
            });

            setNotifications(combined.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
          } else {
            setNotifications(workerLocalNotifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
          }
        } catch (err) {
          console.error("Error fetching derived notifications:", err);
          setNotifications(workerLocalNotifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
        }
      } else {
        setNotifications(workerLocalNotifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      }
    };

    fetchNotifications();
  }, [user]);

  return (
    <Layout>
      <div className="worker-notifications-page">
        <h1>Notifications</h1>
        {notifications.length === 0 ? (
          <div className="no-notifications">
            <p>No notifications available.</p>
          </div>
        ) : (
          <div className="notifications-list">
            {notifications.map(notification => (
              <div key={notification.id} className="notification-card">
                <div className="notification-header">
                  <h3>{notification.title}</h3>
                  <span className="notification-time">
                    {new Date(notification.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="notification-message">{notification.message}</p>


              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default WorkerNotifications;

