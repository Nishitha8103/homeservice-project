import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './FeatureDetail.css';

const featureData = {
  'verified-workers': {
    title: 'Verified Workers',
    subtitle: 'Safety First, Always.',
    description: 'We prioritize your safety above all else. Every worker on our platform undergoes a rigorous multi-step verification process, including background checks, identity verification, and professional skill assessments. You can rest assured knowing that only the best, most trustworthy professionals will enter your home.',
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=1600&auto=format&fit=crop', // attractive cleaning/working photo
    icon: '✅'
  },
  'fair-pricing': {
    title: 'Fair Pricing',
    subtitle: 'Transparent, Upfront Costs.',
    description: 'No hidden fees. No unexpected surges. We believe in complete transparency. Our pricing models are clearly laid out before you simply hit "Book". You pay for exactly what you get, at highly competitive market rates without compromising on quality.',
    image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1600&auto=format&fit=crop', // finance/pricing attractive image
    icon: '💰'
  },
  'quick-service': {
    title: 'Quick Service',
    subtitle: 'On-Time, Every Time.',
    description: 'Your time is valuable. Our network of professionals is geographically optimized to ensure rapid response times. Whether it\'s an emergency repair or a casually scheduled maintenance, our partners pride themselves on punctuality and efficient service delivery.',
    image: 'https://images.unsplash.com/photo-1506784365847-bbad939e9335?w=1600&auto=format&fit=crop', // calendar/time attractive
    icon: '⏱️'
  },
  'shop-products': {
    title: 'Shop Products',
    subtitle: 'High-Quality Supplies Delivered.',
    description: 'Gain access to premium home service products directly through our platform. We source high-grade materials and equipment, giving you the convenience of shopping for everything you need in one place with trusted quality guarantees.',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600&auto=format&fit=crop', // home interior shop
    icon: '🛒'
  }
};

const FeatureDetail = () => {
  const { featureId } = useParams();
  const navigate = useNavigate();
  const feature = featureData[featureId];

  if (!feature) {
    return <div className="feature-not-found">Feature not found. <button onClick={() => navigate('/')}>Go Back</button></div>;
  }

  return (
    <div className="feature-detail-page">
      <nav className="feature-nav">
        <div className="nav-container">
          <div className="logo" style={{cursor: 'pointer'}} onClick={() => navigate('/')}>
             <h2 style={{color: '#333', margin: 0, fontWeight: 800, fontSize: '1.75rem'}}>HomeGenie</h2>
          </div>
          <button onClick={() => navigate('/')} className="back-button">Back to Home</button>
        </div>
      </nav>

      <div className="feature-hero" style={{ backgroundImage: `url(${feature.image})` }}>
        <div className="feature-overlay">
          <div className="feature-hero-content">
            <span className="feature-icon-large">{feature.icon}</span>
            <h1 className="feature-title-lrg">{feature.title}</h1>
            <h2 className="feature-subtitle-lrg">{feature.subtitle}</h2>
          </div>
        </div>
      </div>

      <div className="feature-content-section">
        <div className="feature-content-card">
           <p className="feature-description-txt">{feature.description}</p>
           <button className="feature-cta-btn" onClick={() => navigate('/register/customer')}>Get Started with HomeGenie</button>
        </div>
      </div>
    </div>
  );
};

export default FeatureDetail;
