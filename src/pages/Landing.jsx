import { useNavigate, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Logo from '../components/Logo';
import { supabase } from '../supabase';
import './Landing.css';

const Landing = () => {
  const navigate = useNavigate();

  // Contact info from admin settings
  const [contactInfo, setContactInfo] = useState({
    phone: '+91 6364121438',
    email: 'support@homegenie.com',
    address: 'PIM court road, udupi, karnataka'
  });

  useEffect(() => {
    try {
      const stored = localStorage.getItem('appSettingsGlobal_v2');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.general) {
          setContactInfo({
            phone: parsed.general.contactPhone || '+1 (555) 123-4567',
            email: parsed.general.contactEmail || 'support@homegenie.com',
            address: parsed.general.contactAddress || '123 Service Street, City, State 12345'
          });
        }
      }
    } catch (e) {}
  }, []);

  const serviceCategories = [
    { id: 1, name: 'Welder', icon: '🔧', image: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=800&auto=format&fit=crop', description: 'Expert welding services for homes and businesses.' },
    { id: 2, name: 'Painter', icon: '🎨', image: '/bg/painter2.jpg', description: 'Professional painting solutions for interior and exterior.' },
    { id: 3, name: 'Plumber', icon: '🚰', image: '/bg/plumber2.jpg', description: 'Reliable plumbing maintenance, repairs, and installations.' },
    { id: 4, name: 'Electrical', icon: '⚡', image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&auto=format&fit=crop', description: 'Safe electrical troubleshooting and wiring work.' },
  ];

  const features = [
    {
      id: 'verified-workers',
      icon: '✅',
      title: 'Verified Workers',
      description: 'All workers are verified and background-checked for your safety',
    },
    {
      id: 'fair-pricing',
      icon: '💰',
      title: 'Fair Pricing',
      description: 'Transparent pricing with no hidden charges',
    },
    {
      id: 'quick-service',
      icon: '⏱️',
      title: 'Quick Service',
      description: 'Book services and get them done on time',
    },
    {
      id: 'shop-products',
      icon: '🛒',
      title: 'Shop Products',
      description: 'Browse and buy quality home service products',
    },
  ];



  // Handle click for service cards
  const handleServiceClick = async (serviceName) => {
    const user = supabase.auth.user();
    if (!user) {
      navigate('/login');
    } else {
      navigate(`/customer/workers/${serviceName}`);
    }
  };

  return (
    <div className="landing-page" id="home">
      {/* Navigation */}
      <nav className="landing-nav">
        <div className="nav-container">
          <div className="logo">
            <Logo size="large" />
          </div>
          <div className="nav-center-links">
            <a href="#home">HOME</a>
            <a href="#about">ABOUT US</a>
            <a href="#services">SERVICES</a>
            <a href="#contact">CONTACT</a>
          </div>
          <div className="nav-right">
            <button onClick={() => navigate('/login')} className="nav-link-login">Login</button>
            <button onClick={() => navigate('/register/customer')} className="nav-btn-signup">Sign Up</button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <HeroSlideshow />
      </section>

      {/* Services Section */}
      <section className="services-preview" id="services">
        <div className="container">
          <h2 className="section-title">Our Services</h2>
          <p className="section-subtitle">
            Find skilled professionals for all your home service needs
          </p>
          <div className="services-grid">
            {serviceCategories.map((service) => (
              <div
                key={service.id}
                className="service-card split-card"
                onClick={() => navigate(`/service/${service.name}`)}
              >
                <div className="service-image" style={{ backgroundImage: `url(${service.image})` }}></div>
                <div className="service-content">
                  <div className="service-icon-box">{service.icon}</div>
                  <h3>{service.name}</h3>
                  <p>{service.description}</p>
                  <span className="read-more-link">Read More...</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <h2 className="section-title">Why Choose HomeGenie?</h2>
          <div className="features-grid">
            {features.map((feature) => (
              <div 
                key={feature.title} 
                className="feature-card" 
                onClick={() => navigate(`/features/${feature.id}`)}
                style={{ cursor: 'pointer', transition: 'transform 0.3s ease' }}
              >
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="about-section" id="about">
        <div className="container">
          <h2 className="section-title">About Us</h2>
          <p className="about-description">
            HomeGenie is a revolutionary platform designed to simplify your home maintenance experience. 
            We provide a seamless connection between skilled, verified professionals and customers who value quality and reliability.
            Whether you need a quick repair, a complete renovation, or premium home products, HomeGenie is your trusted partner.
          </p>
          <div className="about-cta">
            <button className="btn-learn-more" onClick={() => navigate('/about')}>
              LEARN MORE
            </button>
          </div>
        </div>
      </section>


      {/* Footer */}
      <footer className="landing-footer">
        <div className="container footer-grid">
          <div className="footer-column brand-info">
            <Logo size="medium" className="white" />
            <p className="footer-tagline">Your trusted home service solution</p>
          </div>
          
          <div className="footer-column">
            <Link to="/about" style={{ textDecoration: 'none' }}>
              <h3>About Us</h3>
            </Link>
            <p>HomeGenie connects customers with skilled professionals for all their home service needs. From plumbing to painting, we provide reliable and verified service providers to make your life easier.</p>
          </div>

          <div className="footer-column">
            <h3>Services</h3>
            <ul className="footer-links">
              <li><Link to="/service/Welder" style={{ color: 'inherit', textDecoration: 'none' }}>Welding</Link></li>
              <li><Link to="/service/Plumber" style={{ color: 'inherit', textDecoration: 'none' }}>Plumbing</Link></li>
              <li><Link to="/service/Electrical" style={{ color: 'inherit', textDecoration: 'none' }}>Electrical</Link></li>
              <li><Link to="/service/Painter" style={{ color: 'inherit', textDecoration: 'none' }}>Painting</Link></li>
            </ul>
          </div>
          
          <div className="footer-column" id="contact">
            <h3>Contact Us</h3>
            <div className="contact-info">
              <p><span>📞</span> Phone: {contactInfo.phone}</p>
              <p><span>✉️</span> Email: {contactInfo.email}</p>
              <p><span>📍</span> Address: {contactInfo.address}</p>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="container">
            <hr />
            <p>&copy; 2024 HomeGenie. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

// Hero Slideshow Component
function HeroSlideshow() {
  const slides = [
    { id: 0, title: 'Plumbing', image: '/bg/plumber2.jpg' },
    { id: 1, title: 'Electrician', image: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=1400&h=800&fit=crop' },
    { id: 2, title: 'Painting', image: '/bg/painter2.jpg' },
    { id: 3, title: 'Welding', image: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?q=80&w=1400&auto=format&fit=crop' },
  ];

  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="hero-slideshow">
      {slides.map((s, i) => (
        <div
          key={s.id}
          className={"slide" + (i === index ? ' active' : '')}
          style={{ backgroundImage: `url(${s.image})` }}
          aria-hidden={i !== index}
        >
          <div className="cta-overlay" style={{ background: 'rgba(0, 0, 0, 0.65)' }}>
            <div className="hero-text-centered">
              <h1 className="hero-title">
                <span className="purple-gradient-text">Your Home Service Solution</span>
                <br/>
                <span className="yellow-text">Made Simple</span>
              </h1>
              <p className="hero-subtitle white-text">
                Connect with skilled professionals and shop quality products for all your home needs.
              </p>
              <div className="hero-buttons">
                <button onClick={() => window.location.href = '/register/customer'} className="btn-primary-large" style={{ color: '#667eea', background: 'white' }}>
                  Get Started
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
      <div className="slideshow-indicators">
        {slides.map((s, i) => (
          <button
            key={s.id}
            className={"indicator" + (i === index ? ' active' : '')}
            onClick={() => setIndex(i)}
            aria-label={`Show ${s.title}`}
          />
        ))}
      </div>
    </div>
  );
}

