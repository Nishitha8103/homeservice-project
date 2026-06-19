import './Logo.css';

const Logo = ({ size = 'medium', className = '' }) => {
  const sizeMap = {
    small: '1.5rem',
    medium: '2rem',
    large: '3rem'
  };

  const fontSize = sizeMap[size] || sizeMap.medium;

  return (
    <div className={`logo-container ${className}`} style={{ fontSize }}>
      <img
        src="/bg/logo.jpeg"
        alt="HomeGenie Logo"
        className="logo-image"
      />
      <span className="logo-text">HomeGenie</span>
    </div>
  );
};

export default Logo;

