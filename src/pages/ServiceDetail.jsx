import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './ServiceDetail.css';

const serviceData = {
  'welder': {
    title: 'Welder',
    subtitle: 'Expert Structural & Custom Welding',
    description: 'Our certified welders are equipped to handle any residential or commercial project. From heavy structural repairs to custom metal fabrications, we bring precision and durability to every joint. Enjoy peace of mind knowing your structures are securely fused by the best in the business.',
    image: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=1600&auto=format&fit=crop',
    icon: '🔧'
  },
  'painter': {
    title: 'Painter',
    subtitle: 'Professional Interior & Exterior Finishes',
    description: 'Transform your space with a fresh coat of high-quality paint. Our professional painters specialize in meticulous prep-work and flawless finishes. Whether you\'re looking for a bold statement wall or an entire exterior makeover, we deliver vibrant, long-lasting results.',
    image: '/bg/painter2.jpg',
    icon: '🎨'
  },
  'plumber': {
    title: 'Plumber',
    subtitle: 'Reliable Piping & Drain Solutions',
    description: 'Don\'t let a leaky pipe ruin your day. Our expert plumbers provide 24/7 rapid response for emergencies alongside comprehensive maintenance and installation services. We ensure your water flows exactly where it needs to, cleanly and safely.',
    image: '/bg/plumber2.jpg',
    icon: '🚰'
  },
  'electrician': {
    title: 'Electrician',
    subtitle: 'Safe, Efficient Electrical Work',
    description: 'Safety first, always. Our licensed electricians tackle everything from complex house rewiring and panel upgrades to simple light fixture installations. We diagnose and fix electrical issues with precision, bringing safe and reliable power directly to your fingertips.',
    image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=1600&auto=format&fit=crop',
    icon: '⚡'
  }
};

const ServiceDetail = () => {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  // match case insensitively
  const service = serviceData[serviceId.toLowerCase()];

  if (!service) {
    return <div className="service-not-found">Service not found. <button onClick={() => navigate('/')}>Go Back</button></div>;
  }

  return (
    <div className="service-detail-page">
      <nav className="service-nav">
        <div className="nav-container">
          <div className="logo" style={{cursor: 'pointer'}} onClick={() => navigate('/')}>
             <h2 style={{color: 'white', margin: 0, fontWeight: 800, fontSize: '1.75rem'}}>HomeGenie</h2>
          </div>
          <button onClick={() => navigate('/')} className="back-button">Back to Home</button>
        </div>
      </nav>

      <div className="service-hero" style={{ backgroundImage: `url(${service.image})` }}>
        <div className="service-overlay">
          <div className="service-hero-content">
            <span className="service-icon-large">{service.icon}</span>
            <h1 className="service-title-lrg">{service.title}</h1>
            <h2 className="service-subtitle-lrg">{service.subtitle}</h2>
          </div>
        </div>
      </div>

      <div className="service-content-section">
        <div className="service-content-card">
           <p className="service-description-txt">{service.description}</p>
           <button className="service-cta-btn" onClick={() => navigate('/register/customer')}>Book a {service.title} Now</button>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetail;
