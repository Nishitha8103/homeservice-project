import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import ProfileSidebar from '../../components/ProfileSidebar';
import { useAuth } from '../../contexts/AuthContext';
import './Customer.css';

const MyReviews = () => {
    const { user } = useAuth();
    const [reviews, setReviews] = useState([]);

    useEffect(() => {
        // Simulated: check for reviews in localStorage or Supabase
        const savedReviews = JSON.parse(localStorage.getItem(`reviews_${user?.id}`) || '[]');
        setReviews(savedReviews);
    }, [user]);

    return (
        <Layout>
            <div className="page-background profile-bg" />
            <div className="profile-dashboard">
                <ProfileSidebar firstName={user?.username?.split(' ')[0]} lastName={user?.username?.split(' ')[1]} />

                <div className="profile-content">
                    {reviews.length > 0 ? (
                        <div className="reviews-list-container">
                            <h2 style={{ marginBottom: '20px' }}>Your Reviews & Ratings</h2>
                            {reviews.map((rev, idx) => (
                                <div key={idx} className="review-card" style={{ padding: '20px', borderBottom: '1px solid #f0f0f0', background: '#fff' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                                        <span style={{ background: '#388e3c', color: '#fff', padding: '2px 6px', borderRadius: '3px', fontSize: '12px' }}>
                                            {rev.rating} ★
                                        </span>
                                        <span style={{ fontWeight: '600' }}>{rev.productName}</span>
                                    </div>
                                    <p style={{ fontSize: '14px', color: '#212121' }}>{rev.comment}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="empty-state-container">
                            <div className="empty-state-illustration">
                                <div className="decor-triangle decor-triangle-1"></div>
                                <div className="decor-triangle decor-triangle-2"></div>
                                <div className="laptop-screen">
                                    <div className="alert-circle-red">!</div>
                                </div>
                                <div className="laptop-base"></div>
                                <div className="decor-triangle decor-triangle-3"></div>
                            </div>
                            <div className="empty-state-title">No Reviews & Ratings</div>
                            <div className="empty-state-subtext">You have not rated or reviewed any product yet!</div>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default MyReviews;
