import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import ProfileSidebar from '../../components/ProfileSidebar';
import { useAuth } from '../../contexts/AuthContext';
import './Customer.css';
import './CustomerNotifications.css';

const CustomerNotifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState('worker'); // 'worker' or 'product'

  useEffect(() => {
    // Load notifications from localStorage
    const allNotifications = JSON.parse(localStorage.getItem('notifications') || '[]');
    const customerNotifications = allNotifications.filter(
      n => n.userId === user?.id || n.role === 'customer'
    ).map(n => {
      // Fix old notification messages to match the new requested reason
      if (n.message && n.message.includes('has been cancelled by admin')) {
        return {
          ...n,
          message: n.message.replace('has been cancelled by admin.', 'has been cancelled for no response')
        };
      }
      return n;
    });
    setNotifications(customerNotifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  }, [user]);

  // Filter notifications based on active tab
  const filteredNotifications = notifications.filter(notification => {
    const title = (notification.title || '').toLowerCase();
    const type = notification.type;

    if (activeTab === 'worker') {
      // Worker/Service related notifications
      return title.includes('booking') ||
        title.includes('worker') ||
        title.includes('service') ||
        type === 'booking_update' ||
        type === 'booking_request_sent' ||
        type === 'booking_cancelled_success';
    } else {
      // Product/Order related notifications
      return title.includes('order') ||
        title.includes('product') ||
        title.includes('payment') ||
        title.includes('shipping') ||
        type === 'order_approved' ||
        type === 'order_deleted';
    }
  });

  return (
    <Layout>
      <div className="page-background profile-bg" />
      <div className="profile-dashboard">
        <ProfileSidebar firstName={user?.username?.split(' ')[0]} lastName={user?.username?.split(' ')[1]} />
        <div className="profile-content">
          <div className="manage-addresses-header">Notifications</div>

          <div className="tabs">
            <button
              className={`tab ${activeTab === 'worker' ? 'active' : ''}`}
              onClick={() => setActiveTab('worker')}
            >
              Worker
            </button>
            <button
              className={`tab ${activeTab === 'product' ? 'active' : ''}`}
              onClick={() => setActiveTab('product')}
            >
              Product
            </button>
          </div>

          {filteredNotifications.length === 0 ? (
            <div className="no-notifications">
              <p>No {activeTab} notifications available.</p>
            </div>
          ) : (
            <div className="notifications-list">
              {filteredNotifications.map(notification => (
                <div key={notification.id} className="notification-card">
                  <div className="notification-header">
                    <h3>{notification.title}</h3>
                    <span className="notification-time">
                      {new Date(notification.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="notification-message">{notification.message}</p>

                  <div className="notification-actions">
                    {/* Show action button for payment notifications */}
                    {notification.actionUrl && (
                      <button
                        className="btn-primary"
                        onClick={() => window.location.href = notification.actionUrl}
                      >
                        Complete Payment
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default CustomerNotifications;
