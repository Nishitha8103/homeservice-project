import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { useAuth } from '../../contexts/AuthContext';
import './Customer.css';

const RateProduct = () => {
    const { productId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [product, setProduct] = useState(null);
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [reviewTitle, setReviewTitle] = useState('');
    const [reviewDescription, setReviewDescription] = useState('');
    const [images, setImages] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    // Tooltip texts for ratings 1-5
    const ratingLabels = ['Very Bad', 'Bad', 'Good', 'Very Good', 'Excellent'];

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);

        files.forEach(file => {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImages(prev => [...prev, reader.result]);
            };
            reader.readAsDataURL(file);
        });
    };

    const removeImage = (index) => {
        setImages(prev => prev.filter((_, i) => i !== index));
    };

    useEffect(() => {
        // Attempt to find product details from orders in localStorage
        // In a real app, this would be an API call
        const allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
        let foundItem = null;

        for (const order of allOrders) {
            const item = order.items.find(i => i.id === productId || i.id === parseInt(productId));
            if (item) {
                foundItem = item;
                break;
            }
        }

        if (foundItem) {
            setProduct(foundItem);
        } else {
            // Fallback: Check 'products' if not found in orders (e.g. direct link)
            const allProducts = JSON.parse(localStorage.getItem('products') || '[]');
            const prod = allProducts.find(p => p.id === parseInt(productId));
            if (prod) setProduct(prod);
        }
    }, [productId]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (rating === 0) {
            alert('Please select a star rating.');
            return;
        }

        setIsSubmitting(true);

        const newReview = {
            id: Date.now(),
            productId: productId,
            userId: user.id,
            userName: user.username || user.email,
            rating,
            title: reviewTitle,
            comment: reviewDescription,
            images: images, // Including previews in the save
            date: new Date().toISOString()
        };

        // Save to localStorage (simulated backend)
        const existingReviews = JSON.parse(localStorage.getItem('reviews') || '[]');
        localStorage.setItem('reviews', JSON.stringify([...existingReviews, newReview]));

        // Also update generic user reviews list if used elsewhere
        const userReviews = JSON.parse(localStorage.getItem(`reviews_${user.id}`) || '[]');
        localStorage.setItem(`reviews_${user.id}`, JSON.stringify([...userReviews, { ...newReview, productName: product?.name || 'Product' }]));

        setTimeout(() => {
            setIsSubmitting(false);
            setShowSuccessModal(true);
        }, 1000);
    };

    const handleModalOk = () => {
        navigate('/customer/my-bookings');
    };

    if (!product) {
        return (
            <Layout>
                <div className="rate-product-page">Loading...</div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="page-background" style={{
                backgroundColor: '#f1f3f6',
                minHeight: '100vh',
                padding: '2rem 0',
                backgroundImage: 'none', // Ensure no image
                position: 'fixed', // Fix to cover screen
                top: 0,
                left: 0,
                width: '100%',
                zIndex: -1 // Behind content but in front of global bg if any
            }} />
            <div className="rate-product-page-wrapper">
                <div className="rate-product-header">
                    <div className="header-left">
                        <h2>Ratings & Reviews</h2>
                    </div>
                    <div className="header-right">
                        <div className="product-summary-small">
                            <span className="product-name">{product.name}</span>
                            {product.image && <img src={product.image} alt={product.name} className="product-thumb-small" />}
                        </div>
                    </div>
                </div>

                <div className="rate-product-grid">
                    {/* Left Sidebar - Guidelines */}
                    <div className="rate-product-sidebar-card">
                        <div className="sidebar-section">
                            <h3>What makes a good review</h3>
                            <div className="sidebar-divider" />
                            <h4>Have you used this product?</h4>
                            <p>Your review should be about your experience with the product.</p>

                            <div className="sidebar-divider" />
                            <h4>Why review a product?</h4>
                            <p>Your valuable feedback will help fellow shoppers decide!</p>

                            <div className="sidebar-divider" />
                            <h4>How to review a product?</h4>
                            <p>Your review should include facts. An honest opinion is always appreciated. If you have an issue with the product or service please contact us from the help centre.</p>
                        </div>
                    </div>

                    {/* Main Form Area */}
                    <div className="rate-product-main-card">
                        <div className="form-section">
                            <h3>Rate this product</h3>
                            <div className="star-rating-container">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <div
                                        key={star}
                                        className="star-wrapper"
                                        onMouseEnter={() => setHoverRating(star)}
                                        onMouseLeave={() => setHoverRating(0)}
                                        onClick={() => setRating(star)}
                                    >
                                        <span
                                            className={`star ${star <= (hoverRating || rating) ? 'filled' : ''}`}
                                        >
                                            ★
                                        </span>
                                        {/* Tooltip only shows when this specific star is being hovered */}
                                        {hoverRating === star && (
                                            <div className={`rating-tooltip tooltip-${star}`}>
                                                {ratingLabels[star - 1]}
                                                <div className="tooltip-arrow"></div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="form-section">
                            <h3>Review this product</h3>
                            <form onSubmit={handleSubmit}>
                                <div className="form-group review-textarea-group">
                                    <label className={!reviewDescription && isSubmitting ? 'label-error' : ''}>Description</label>
                                    {!reviewDescription && isSubmitting && <span className="error-text">Description cannot be empty</span>}
                                    <textarea
                                        placeholder="Description..."
                                        value={reviewDescription}
                                        onChange={(e) => setReviewDescription(e.target.value)}
                                        rows={6}
                                        className={`review-textarea ${!reviewDescription && isSubmitting ? 'textarea-error' : ''}`}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="input-label-small">Title (optional)</label>
                                    <input
                                        type="text"
                                        placeholder="Review title..."
                                        value={reviewTitle}
                                        onChange={(e) => setReviewTitle(e.target.value)}
                                        className="review-title-input"
                                    />
                                </div>

                                <div className="form-group review-upload-section">
                                    <div className="image-previews-container">
                                        {images.map((img, index) => (
                                            <div key={index} className="image-preview-wrapper">
                                                <img src={img} alt={`Preview ${index}`} className="review-image-preview" />
                                                <button
                                                    type="button"
                                                    className="remove-image-btn"
                                                    onClick={() => removeImage(index)}
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        ))}

                                        <label className="upload-btn" htmlFor="review-image-upload">
                                            <div className="camera-plus-icon">
                                                <span className="camera-mini">📷</span>
                                                <span className="plus-sign">+</span>
                                            </div>
                                            <input
                                                type="file"
                                                id="review-image-upload"
                                                hidden
                                                accept="image/*"
                                                multiple
                                                onChange={handleImageChange}
                                            />
                                        </label>
                                    </div>
                                </div>

                                <div className="form-actions-right">
                                    <button type="submit" className="btn-submit-review" disabled={isSubmitting}>
                                        {isSubmitting ? 'SUBMITTING...' : 'SUBMIT'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            {/* Success Modal */}
            {showSuccessModal && (
                <div className="review-success-modal-overlay">
                    <div className="review-success-modal">
                        <div className="success-icon-wrapper">
                            <i className="fas fa-check-circle"></i>
                        </div>
                        <h3>Success!</h3>
                        <p>Your Ratings & Reviews successfully submitted</p>
                        <button className="btn-modal-ok" onClick={handleModalOk}>
                            Ok
                        </button>
                    </div>
                </div>
            )}
        </Layout>
    );
};

export default RateProduct;