import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { supabase } from '../supabase';
import Footer from './Footer';
import Logo from './Logo';
import './Layout.css';

const Layout = ({ children, showHeader = true }) => {
  const { user, logout, isCustomer, isWorker, isAdmin } = useAuth();
  const { getItemCount } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [adminNotifications, setAdminNotifications] = useState([]);
  const menuRef = useRef(null);

  useEffect(() => {
    if (isAdmin) {
      const fetchAdminNotifs = async () => {
        const { data: newUsers } = await supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(8);

        const { data: newOrders } = await supabase
          .from('orders')
          .select('id, items, created_at, shipping_info')
          .order('created_at', { ascending: false })
          .limit(8);

        let notifs = [];
        (newUsers || []).forEach(u => {
          const role = (u.role || '').toLowerCase();
          if (role === 'admin') return;

          notifs.push({
            id: 'user_' + u.id,
            type: 'user',
            date: new Date(u.created_at),
            text: `New ${role === 'customer' ? 'Customer' : 'Worker'} joined: ${u.full_name || u.username || u.email?.split('@')[0] || 'Unknown'}`
          });
        });

        (newOrders || []).forEach(o => {
          let itemName = 'Products';
          try {
             const parsedItems = typeof o.items === 'string' ? JSON.parse(o.items) : o.items;
             if (parsedItems && parsedItems.length > 0) {
                itemName = parsedItems[0].name + (parsedItems.length > 1 ? ` +${parsedItems.length - 1} more` : '');
             }
          } catch(e) {}
          
          const cName = o.shipping_info?.name || o.shipping_info?.fullName || o.shippingInfo?.fullName || 'Customer';
          notifs.push({
            id: 'order_' + o.id,
            type: 'order',
            date: new Date(o.created_at),
            text: `New order by ${cName}: ${itemName}`
          });
        });

        notifs.sort((a, b) => b.date - a.date);
        setAdminNotifications(notifs.slice(0, 12));
      };
      
      fetchAdminNotifs();
      
      // Auto-refresh every minute
      const interval = setInterval(fetchAdminNotifs, 60000);
      return () => clearInterval(interval);
    }
  }, [isAdmin]);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMenuOpen(false);
  };

  const handleExit = () => {
    if (window.confirm('Are you sure you want to exit?')) {
      window.close();
    }
    setMenuOpen(false);
  };


  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Manage body class for worker mode background
  useEffect(() => {
    if (isWorker) {
      document.body.classList.add('worker-mode');
    } else {
      document.body.classList.remove('worker-mode');
    }

    // Cleanup on unmount
    return () => {
      document.body.classList.remove('worker-mode');
    };
  }, [isWorker]);

  // Manage body class for admin dark mode
  useEffect(() => {
    if (isAdmin) {
      document.body.classList.add('admin-mode');
    } else {
      document.body.classList.remove('admin-mode');
    }

    return () => {
      document.body.classList.remove('admin-mode');
    };
  }, [isAdmin]);

  if (!showHeader) {
    return <>{children}</>;
  }

  return (
    <div className={`layout ${isWorker ? 'worker-layout' : ''} ${isAdmin ? 'admin-layout' : ''}`}>
      {showHeader && (
        <header className="header">
          <div className="header-container">
            <Link to={isAdmin ? '/admin/dashboard' : isWorker ? '/worker/home' : '/customer/home'} className="logo-link">
              <Logo size="medium" className="white" />
            </Link>
            <nav className="nav">
              {isCustomer && (
                <>
                  <Link to="/customer/home">Home</Link>
                  <Link to="/customer/my-bookings">My Bookings</Link>
                  <Link to="/customer/cart">
                    Cart ({getItemCount()})
                  </Link>
                  <Link to="/customer/profile">Profile</Link>
                </>
              )}
              {isWorker && (
                <>
                  <Link to="/worker/home">Home</Link>
                  <Link to="/worker/my-bookings">My Bookings</Link>
                  <Link to="/worker/transaction-history">Payments</Link>
                </>
              )}
              {isAdmin && (
                <>
                  <Link to="/admin/dashboard">Dashboard</Link>
                  <Link to="/admin/users">Users</Link>
                  <Link to="/admin/services-products">Services & Products</Link>
                  <Link to="/admin/product-orders">Orders</Link>
                  <Link to="/admin/reports">Reports</Link>
                  <Link to="/admin/settings">Settings</Link>
                </>
              )}
              <div className="menu-container" ref={menuRef}>
                <button
                  className="profile-menu-btn"
                  onClick={() => setMenuOpen(!menuOpen)}
                  aria-label="Profile Menu"
                >
                  {user?.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt="Profile"
                      className="profile-avatar"
                    />
                  ) : (
                    <div className="profile-avatar-placeholder">
                      {user?.username ? user.username.charAt(0).toUpperCase() : '👤'}
                    </div>
                  )}
                </button>
                {menuOpen && (
                  <div className="dropdown-menu" style={isAdmin ? { width: '320px', right: '-10px' } : {}}>
                    {isAdmin ? (
                      <>
                        <div className="menu-header-title">Your Account</div>

                        <button onClick={() => { navigate('/admin/notifications'); setMenuOpen(false); }} className="menu-item">
                          <span className="menu-icon-item">🔔</span>
                          All Notifications
                        </button>
                        
                        <button onClick={handleLogout} className="menu-item">
                          <span className="menu-icon-item">🚪</span>
                          Logout Admin
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="menu-header-title">Your Account</div>

                        <button onClick={() => {
                          if (isCustomer) navigate('/customer/profile');
                          else if (isWorker) navigate('/worker/my-profile');
                          setMenuOpen(false);
                        }} className="menu-item">
                          <span className="menu-icon-item">👤</span>
                          My Profile
                        </button>

                        <button onClick={() => {
                          if (isCustomer) navigate('/customer/my-bookings');
                          else if (isWorker) navigate('/worker/my-bookings');
                          setMenuOpen(false);
                        }} className="menu-item">
                          <span className="menu-icon-item">📦</span>
                          Orders
                        </button>

                        {isCustomer && (
                          <>
                            <button onClick={() => {
                              navigate('/customer/addresses');
                              setMenuOpen(false);
                            }} className="menu-item">
                              <span className="menu-icon-item">📍</span>
                              Saved Addresses
                            </button>

                            <button onClick={() => {
                              navigate('/customer/wishlist');
                              setMenuOpen(false);
                            }} className="menu-item">
                              <span className="menu-icon-item">❤️</span>
                              Wishlist ({getItemCount()})
                            </button>
                          </>
                        )}

                        <button onClick={() => {
                          if (isCustomer) navigate('/customer/notifications');
                          else if (isWorker) navigate('/worker/notifications');
                          setMenuOpen(false);
                        }} className="menu-item">
                          <span className="menu-icon-item">🔔</span>
                          Notifications
                        </button>

                        {isCustomer && (
                          <button onClick={() => {
                            navigate('/customer/transaction-history');
                            setMenuOpen(false);
                          }} className="menu-item">
                            <span className="menu-icon-item">💳</span>
                            Transaction History
                          </button>
                        )}

                        {isWorker && (
                          <button onClick={() => {
                            navigate('/worker/transaction-history');
                            setMenuOpen(false);
                          }} className="menu-item">
                            <span className="menu-icon-item">💳</span>
                            Transaction History
                          </button>
                        )}

                        <button onClick={handleLogout} className="menu-item">
                          <span className="menu-icon-item">🚪</span>
                          Logout
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </nav>
          </div>
        </header>
      )}
      <main className="main-content">{children}</main>
      {!isAdmin && <Footer />}
    </div>
  );
};

export default Layout;

