import React from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import './About.css';

const About = () => {
  const navigate = useNavigate();

  const details = [
    {
      title: "Skilled & Verified Workers",
      description: "Every professional on HomeGenie undergoes a rigorous background check and skills assessment. We ensure only the best make it to your doorstep, providing peace of mind and top-tier expertise.",
      image: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?q=80&w=800&auto=format&fit=crop",
      icon: "👷"
    },
    {
      title: "Comprehensive Services",
      description: "From emergency plumbing to aesthetic painting and safe electrical work, our services cover every corner of your home. We use modern tools and high-quality materials to deliver lasting results.",
      image: "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?q=80&w=800&auto=format&fit=crop",
      icon: "🛠️"
    },
    {
      title: "Premium Home Products",
      description: "Beyond services, we offer a curated selection of home maintenance products. Shop with confidence for items that are tested and recommended by our own experts.",
      image: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?q=80&w=800&auto=format&fit=crop",
      icon: "🛒"
    }
  ];

  return (
    <div className="about-details-page">
      {/* Mini Nav */}
      <nav className="about-nav">
        <div className="container nav-box">
          <div className="logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
            <Logo size="medium" className="white" />
          </div>
          <button className="back-btn" onClick={() => navigate('/')}>← Back Home</button>
        </div>
      </nav>

      {/* Hero Banner - Clean gradient instead of image */}
      <header className="about-hero-banner">
        <div className="hero-pattern"></div>
        <div className="container hero-banner-content">
          <span className="hero-tag">ABOUT HOMEGENIE</span>
          <h1>Your Trusted Home <br/> Service Partner</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="about-main container">
        <section className="about-vision">
          <div className="vision-badge">OUR VISION</div>
          <h2>We believe home maintenance should be stress-free</h2>
          <p>Our platform is built on transparency, safety, and a commitment to quality. No more chasing workers or worrying about overpricing—HomeGenie handles it all.</p>
        </section>

        <section className="details-grid">
          {details.map((detail, idx) => (
            <div key={idx} className={`detail-card ${idx % 2 !== 0 ? 'reverse' : ''}`}>
              <div className="detail-image">
                <img src={detail.image} alt={detail.title} />
                <div className="image-accent"></div>
              </div>
              <div className="detail-info">
                <div className="item-icon">{detail.icon}</div>
                <h3>{detail.title}</h3>
                <p>{detail.description}</p>
              </div>
            </div>
          ))}
        </section>

        <section className="usability-section">
          <div className="vision-badge">WHY CHOOSE US</div>
          <h2>How It Helps You</h2>
          <div className="benefit-grid">
            <div className="benefit">
              <div className="benefit-icon">🛡️</div>
              <h4>Verified Safety</h4>
              <p>Every worker is background-verified for your absolute security.</p>
            </div>
            <div className="benefit">
              <div className="benefit-icon">💰</div>
              <h4>Fair & Clear Pricing</h4>
              <p>No hidden fees. Pay exactly what you see up front.</p>
            </div>
            <div className="benefit">
              <div className="benefit-icon">🏠</div>
              <h4>One-Stop Solution</h4>
              <p>Request service and buy products in one place.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="about-footer">
        <p>&copy; 2024 HomeGenie. Built for Excellence.</p>
      </footer>
    </div>
  );
};

export default About;
