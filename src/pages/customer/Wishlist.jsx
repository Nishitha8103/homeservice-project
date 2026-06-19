import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import ProfileSidebar from '../../components/ProfileSidebar';
import { useAuth } from '../../contexts/AuthContext';
import './Customer.css';

const Wishlist = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [wishlist, setWishlist] = useState([]);

    useEffect(() => {
        const savedWishlist = JSON.parse(localStorage.getItem(`wishlist_${user?.id}`) || '[]');
        setWishlist(savedWishlist);
    }, [user]);

    const handleRemove = (productId) => {
        const updated = wishlist.filter(item => item.id !== productId);
        setWishlist(updated);
        localStorage.setItem(`wishlist_${user?.id}`, JSON.stringify(updated));
    };

    return (
        <Layout>
            <div className="page-background profile-bg" />
            <div className="profile-dashboard">
                <ProfileSidebar firstName={user?.username?.split(' ')[0]} lastName={user?.username?.split(' ')[1]} />

                <div className="profile-content">
                    <div className="wishlist-container">
                        <h2 className="wishlist-header">My Wishlist ({wishlist.length})</h2>

                        {wishlist.length > 0 ? (
                            <div className="wishlist-items-list">
                                {wishlist.map((item) => (
                                    <div key={item.id} className="wishlist-item">
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                            className="wishlist-prod-img"
                                            onClick={() => navigate(`/product/${item.id}`)}
                                        />
                                        <div className="wishlist-prod-details">
                                            <div className="wishlist-prod-title" onClick={() => navigate(`/product/${item.id}`)}>
                                                {item.name}
                                            </div>
                                            <div className="wishlist-rating-badge">
                                                4.4 ★
                                            </div>
                                            <div className="wishlist-price-row">
                                                <span className="wishlist-curr-price">₹{item.price}</span>
                                                {item.originalPrice && (
                                                    <>
                                                        <span className="wishlist-mrp">₹{item.originalPrice}</span>
                                                        <span className="wishlist-discount">
                                                            {Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)}% off
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                        <div
                                            className="remove-wishlist-btn"
                                            onClick={() => handleRemove(item.id)}
                                            title="Remove from Wishlist"
                                        >
                                            🗑️
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="empty-state-container" style={{ minHeight: '400px' }}>
                                <div className="empty-state-illustration">
                                    <div className="laptop-screen" style={{ borderColor: '#2874f0' }}>
                                        <div className="alert-circle-red" style={{ background: '#e7f0ff', color: '#2874f0' }}>❤</div>
                                    </div>
                                    <div className="laptop-base"></div>
                                </div>
                                <div className="empty-state-title">Empty Wishlist</div>
                                <div className="empty-state-subtext">You haven't liked any products yet.</div>
                                <button
                                    className="deliver-here-btn"
                                    style={{ marginTop: '20px', padding: '12px 40px' }}
                                    onClick={() => navigate('/')}
                                >
                                    Add Items
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Wishlist;
