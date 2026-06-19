import  { useState, useEffect } from 'react';
import './SplashScreen.css';

const SplashScreen = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const duration = 3000; // 3 seconds
    const interval = 30; // 30ms for smooth progress
    const increment = (interval / duration) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(onComplete, 200); // Small delay after 100%
          return 100;
        }
        return prev + increment;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <div className="splash-screen">
      <div className="splash-content">
        <div className="splash-logo-container">
          <img
            src="/bg/logo.jpeg"
            alt="HomeGenie Logo"
            className="splash-logo pulsing"
          />
        </div>
        <div className="splash-info">
          <h1 className="splash-name">HomeGenie</h1>
          <p className="splash-slogan">Your Trusted Home Service Solution</p>
        </div>
        
        <div className="progress-container">
          <div className="progress-bar-background">
            <div 
              className="progress-bar-fill" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className="loading-text">Loading your experience...</p>
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
