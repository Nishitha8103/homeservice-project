import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import './Customer.css';

const CustomerHome = () => {
  const navigate = useNavigate();

  const videos = [
    { id: 1, src: '/videos/homepagevdo1.mp4' },
    { id: 2, src: '/videos/homepagevdo2.mp4' },
    { id: 3, src: '/videos/homepagevdo3.mp4' },
    { id: 4, src: '/videos/homepage4.mp4' },
  ];

  const [currentProductVideo, setCurrentProductVideo] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    const productVideoElement = document.getElementById(`product-video-${currentProductVideo}`);
    if (productVideoElement && isPlaying) {
      productVideoElement.play().catch(err => console.log('Video autoplay prevented:', err));
    }
  }, [currentProductVideo, isPlaying]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentProductVideo((prev) => (prev + 1) % videos.length);
    }, 10000); // Change product video every 10 seconds

    return () => clearInterval(interval);
  }, [videos.length]);

  const handleProductVideoEnd = () => {
    setCurrentProductVideo((prev) => (prev + 1) % videos.length);
  };

  const serviceCategories = [
    { id: 1, name: 'Welder', image: 'https://tse2.mm.bing.net/th/id/OIP.LUxx6pn1npCviGK0tdeIIgHaEI?cb=defcache2&defcache=1&rs=1&pid=ImgDetMain&o=7&rm=3' },
    { id: 2, name: 'Painter', image: 'https://tse2.mm.bing.net/th/id/OIP.jNltEedSI7a4cf6QFI1BiwHaE9?cb=defcache2&defcache=1&w=1854&h=1242&rs=1&pid=ImgDetMain&o=7&rm=3' },
    { id: 3, name: 'Plumber', image: 'https://lirp.cdn-website.com/5b143cfb/dms3rep/multi/opt/G-1-320w.jpg' },
    { id: 4, name: 'Electrician', image: 'https://alis.alberta.ca/media/697347/electrician-istock-487018428.jpg' },
  ];

  const productCategories = [
    { id: 1, name: 'Welds', image: 'https://i.etsystatic.com/15969478/r/il/f2e38e/5515311495/il_1588xN.5515311495_h598.jpg', category: 'welds' },
    { id: 2, name: 'Electronics', image: 'https://i.pinimg.com/originals/bc/c0/6b/bcc06b9189121e9ee244bb88a44e5850.jpg', category: 'electronics' },
    { id: 3, name: 'Plumbing', image: 'https://savvyhousekeeping.com/wp-content/uploads/2024/01/plumbing.png', category: 'plumbing' },
    { id: 4, name: 'Paints', image: 'https://th.bing.com/th/id/R.3f64b80b39d3750e1ee4914ef0cd14ed?rik=h%2bqTjJDkMR5xbg&riu=http%3a%2f%2fclipground.com%2fimages%2fbuilding-painting-clipart-10.jpg&ehk=VpAPO1JiwB9Ad%2bR1McavGHeH5xLH12l%2fcXUO3sXFi0Q%3d&risl=&pid=ImgRaw&r=0', category: 'paints' },
  ];

  const handleServiceClick = (category) => {
    navigate(`/customer/workers/${category.toLowerCase()}`);
  };

  const handleProductClick = (category) => {
    navigate(`/customer/products/${category}`);
  };

  return (
    <Layout>
      <div className="customer-home-wrapper"></div>
      <div className="customer-home">
        <section className="hero-section">
          <h1>Welcome to HomeGenie</h1>
          <p>Your one-stop solution for all home services and products</p>
        </section>

        <section className="services-section">
          <h2>Find the Skilled Worker</h2>
          <div className="category-grid">
            {serviceCategories.map(category => (
              <div
                key={category.id}
                className="category-card"
                onClick={() => handleServiceClick(category.name)}
              >
                <div className="category-image">
                  <img src={category.image} alt={category.name} />
                </div>
                <h3>{category.name}</h3>
              </div>
            ))}
          </div>
        </section>

        <section className="products-section">
          {/* Product Video Slideshow */}
          <div className="product-video-slideshow">
            {videos.map((video, index) => (
              <video
                key={video.id}
                id={`product-video-${index}`}
                className={`product-video-slide ${index === currentProductVideo ? 'active' : ''}`}
                src={video.src}
                autoPlay={index === currentProductVideo}
                loop={false}
                muted
                playsInline
                onEnded={handleProductVideoEnd}
              />
            ))}
            <div className="product-video-overlay"></div>
            <div className="product-video-indicators">
              {videos.map((video, index) => (
                <button
                  key={video.id}
                  className={`product-video-indicator ${index === currentProductVideo ? 'active' : ''}`}
                  onClick={() => setCurrentProductVideo(index)}
                  aria-label={`Go to product video ${index + 1}`}
                />
              ))}
            </div>
          </div>
          <h2>Shop for Product</h2>
          <div className="category-grid">
            {productCategories.map(category => (
              <div
                key={category.id}
                className="category-card"
                onClick={() => handleProductClick(category.category)}
              >
                <div className="category-image">
                  <img src={category.image} alt={category.name} />
                </div>
                <h3>{category.name}</h3>
              </div>
            ))}
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default CustomerHome;

