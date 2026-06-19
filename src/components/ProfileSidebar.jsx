import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const ProfileSidebar = ({ firstName, lastName }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { logout } = useAuth();

    const isActive = (path) => location.pathname === path;

    const menuItems = [
        {
            section: 'MY ORDERS',
            icon: '📦',
            path: '/customer/my-bookings', // Or regular orders if separate
            items: []
        },
        {
            section: 'ACCOUNT SETTINGS',
            icon: '👤',
            items: [
                { label: 'Profile Information', path: '/customer/profile' },
                { label: 'Manage Addresses', path: '/customer/addresses' },
            ]
        },
        {
            section: 'PAYMENTS',
            icon: '💳',
            items: [
                { label: 'Saved UPI', path: '/customer/saved-upi' },
                { label: 'Saved Cards', path: '/customer/saved-cards' },
            ]
        },
        {
            section: 'MY STUFF',
            icon: '📂',
            items: [
                { label: 'My Reviews & Ratings', path: '/customer/reviews' },
                { label: 'All Notifications', path: '/customer/notifications' },
                { label: 'My Wishlist', path: '/customer/wishlist' },
            ]
        }
    ];

    return (
        <div className="profile-sidebar">
            <div className="sidebar-user-card">
                <div className="avatar-circle">
                    {firstName?.[0] || 'U'}
                </div>
                <div className="user-welcome-info">
                    <div className="user-welcome-text">Hello,</div>
                    <div className="user-name-display">{firstName} {lastName}</div>
                </div>
            </div>

            <div className="sidebar-menu">
                {menuItems.map((section, idx) => (
                    <div key={idx} className="menu-section">
                        <div
                            className="menu-header"
                            onClick={() => section.path && navigate(section.path)}
                            style={{ cursor: section.path ? 'pointer' : 'default' }}
                        >
                            <span className="menu-header-icon">{section.icon}</span>
                            {section.section}
                            {section.path && <span style={{ marginLeft: 'auto', color: '#878787' }}>›</span>}
                        </div>
                        {section.items.map((item, idy) => (
                            <div
                                key={idy}
                                className={`menu-item ${isActive(item.path) ? 'active' : ''}`}
                                onClick={() => item.path !== '#' && navigate(item.path)}
                            >
                                {item.label}
                                {item.extra && (
                                    <span style={{ color: '#388e3c', fontSize: '12px', fontWeight: 'bold', marginLeft: '5px' }}>
                                        {item.extra}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                ))}
            </div>

            <div className="logout-section" onClick={logout}>
                <span className="logout-icon">🚪</span>
                Logout
            </div>
        </div>
    );
};

export default ProfileSidebar;
