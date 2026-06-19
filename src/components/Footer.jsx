import { Link } from 'react-router-dom';
import Logo from './Logo';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="app-footer">
      <div className="footer-container">
        <div className="footer-section">
          <div className="footer-logo">
            <Link to="/" className="footer-logo-link">
              <Logo size="large" className="white" />
            </Link>
            <p className="footer-tagline">Your trusted home service solution</p>
          </div>
        </div>

        <div className="footer-section">
          <Link to="/about" style={{ textDecoration: 'none' }}>
            <h3 className="footer-title">About Us</h3>
          </Link>
          <p className="footer-description">
            HomeGenie connects customers with skilled professionals for all their home service needs. 
            From plumbing to painting, we provide reliable and verified service providers to make your life easier.
          </p>
        </div>

        <div className="footer-section">
          <h3 className="footer-title">Services</h3>
          <ul className="footer-links">
            <li><Link to="/service/Welder">Welding</Link></li>
            <li><Link to="/service/Plumber">Plumbing</Link></li>
            <li><Link to="/service/Electrical">Electrical</Link></li>
            <li><Link to="/service/Painter">Painting</Link></li>
          </ul>
        </div>

        <div className="footer-section">
          <h3 className="footer-title">Contact Us</h3>
          <div className="footer-contact">
            <div className="contact-item">
              <span className="contact-icon">📞</span>
              <span>Phone: +91 6364121438</span>
            </div>
            <div className="contact-item">
              <span className="contact-icon">📧</span>
              <span>Email: support@homegenie.com</span>
            </div>
            <div className="contact-item">
              <span className="contact-icon">📍</span>
              <span>Address: PIM court road, udupi, karnataka</span>
            </div>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; 2024 HomeGenie. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;

