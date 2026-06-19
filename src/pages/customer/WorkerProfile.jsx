import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { supabase } from '../../supabase';
import './Customer.css';

const WorkerProfile = () => {
  const { workerId } = useParams();
  const navigate = useNavigate();
  const [worker, setWorker] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const loadWorkerData = async () => {
    try {
      setLoading(true);

      // Try to fetch from Supabase first
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', workerId)
        .eq('role', 'worker')
        .single();

      const { data: workerProfileData, error: workerProfileError } = await supabase
        .from('worker_profiles')
        .select('*')
        .eq('user_id', workerId)
        .single();

      if (profileError && workerProfileError) {
        console.error('Error loading worker from Supabase:', profileError, workerProfileError);
        // Fallback to localStorage
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const foundWorker = users.find(u => u.id === workerId && u.role === 'worker');
        setWorker(foundWorker);
      } else {
        // Combine data from both tables
        const mappedWorker = {
          id: workerId,
          username: workerProfileData?.full_name || profileData?.full_name || profileData?.username || profileData?.email?.split('@')[0] || 'Worker',
          profession: workerProfileData?.profession || profileData?.profession,
          state: profileData?.state || '',
          district: profileData?.district || '',
          profileImage: workerProfileData?.profile_image || profileData?.profile_image || profileData?.profileImage || '',
          email: profileData?.email,
          contact: workerProfileData?.contact || '',
          services: workerProfileData?.services || '',
          availability: workerProfileData?.availability !== undefined ? workerProfileData.availability : (profileData?.availability !== undefined ? profileData.availability : true),
          completed_service_images: workerProfileData?.completed_service_images || [],
          age: workerProfileData?.age || '',
          availability_start: workerProfileData?.availability_start || '09:00',
          availability_end: workerProfileData?.availability_end || '17:00',
          same_day_price: workerProfileData?.same_day_price || null,
          pre_day_price: workerProfileData?.pre_day_price || null,
        };
        setWorker(mappedWorker);
      }
    } catch (err) {
      console.error('Error loading worker:', err);
      // Fallback to localStorage
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const foundWorker = users.find(u => u.id === workerId && u.role === 'worker');
      setWorker(foundWorker);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkerData();

    // Listen for storage changes (when worker updates their profile)
    const handleStorageChange = (e) => {
      if (e.key === 'users') {
        loadWorkerData();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    // Also listen for custom event when same-tab updates occur
    window.addEventListener('userUpdated', loadWorkerData);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('userUpdated', loadWorkerData);
    };
  }, [workerId]);

  const handlePrevImage = () => {
    if (worker.completed_service_images && worker.completed_service_images.length > 0) {
      setCurrentImageIndex((prev) =>
        prev === 0 ? worker.completed_service_images.length - 1 : prev - 1
      );
    }
  };

  const handleNextImage = () => {
    if (worker.completed_service_images && worker.completed_service_images.length > 0) {
      setCurrentImageIndex((prev) =>
        prev === worker.completed_service_images.length - 1 ? 0 : prev + 1
      );
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="worker-profile-page">
          <p>Loading worker profile...</p>
        </div>
      </Layout>
    );
  }

  if (!worker) {
    return (
      <Layout>
        <div className="worker-profile-page">
          <p>Worker not found</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="page-background" />
      <div className="worker-profile-page">
        <div className="worker-profile-container">
          {/* Left Column */}
          <div className="worker-left-section">
            {/* Worker Name and Profession with Profile Image */}
            <div className="worker-header-section">
              <div className="worker-profile-avatar">
                {worker.profileImage ? (
                  <img src={worker.profileImage} alt={worker.username} />
                ) : (
                  <div className="avatar-placeholder">
                    {worker.username.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="worker-header-info">
                <h1>{worker.username}</h1>
                <p className="worker-profession">{worker.profession}</p>
              </div>
            </div>

            {/* Personal Information */}
            <div className="worker-info-card">
              <h2>Personal Information</h2>
              <div className="info-list">
                <div className="info-item">
                  <span className="info-label">Username:</span>
                  <span className="info-value">{worker.username}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Profession:</span>
                  <span className="info-value">{worker.profession}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Location:</span>
                  <span className="info-value">{worker.district}, {worker.state}</span>
                </div>
                {worker.services && (
                  <div className="info-item">
                    <span className="info-label">Services:</span>
                    <span className="info-value">{worker.services}</span>
                  </div>
                )}
                {worker.contact && (
                  <div className="info-item">
                    <span className="info-label">Contact:</span>
                    <span className="info-value">{worker.contact}</span>
                  </div>
                )}
                {worker.age && (
                  <div className="info-item">
                    <span className="info-label">Age:</span>
                    <span className="info-value">{worker.age}</span>
                  </div>
                )}
                {worker.availability !== undefined && (
                  <div className="info-item">
                    <span className="info-label">Availability:</span>
                    <span className="info-value">
                      {worker.availability ? 'Available' : 'Not Available'}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Service Details */}
            <div className="worker-service-card">
              <h2>Service Details</h2>
              <div className="service-items">
                <div className="service-item">
                  <div className="service-icon">
                    <i className="fas fa-clock"></i>
                  </div>
                  <div className="service-text">
                    <h4>Duration</h4>
                    <p>minutes</p>
                  </div>
                </div>

                <div className="service-item">
                  <div className="service-icon">
                    <i className="fas fa-map-marker-alt"></i>
                  </div>
                  <div className="service-text">
                    <h4>Service Area</h4>
                    <p>All major cities</p>
                  </div>
                </div>

                <div className="service-item">
                  <div className="service-icon">
                    <i className="fas fa-user-check"></i>
                  </div>
                  <div className="service-text">
                    <h4>Professional</h4>
                    <p>Verified service providers</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="worker-right-section">
            {/* Image Carousel with Title */}
            <div className="worker-image-section-right">
              {/* Added Title explicitly as requested */}
              <h2 style={{ marginBottom: '1rem', fontSize: '1.2rem', fontWeight: '600', color: '#1f2937' }}>Completed Works</h2>
              {worker.completed_service_images && worker.completed_service_images.length > 0 ? (
                <div className="worker-image-carousel">
                  <div className="main-image-container">
                    <button className="carousel-btn prev" onClick={handlePrevImage}>
                      <i className="fas fa-chevron-left"></i>
                    </button>
                    <img
                      src={worker.completed_service_images[currentImageIndex]}
                      alt={`Work ${currentImageIndex + 1}`}
                      className="main-carousel-image"
                    />
                    <button className="carousel-btn next" onClick={handleNextImage}>
                      <i className="fas fa-chevron-right"></i>
                    </button>
                  </div>
                  <div className="thumbnail-container">
                    {worker.completed_service_images.map((image, index) => (
                      <div
                        key={index}
                        className={`thumbnail ${index === currentImageIndex ? 'active' : ''}`}
                        onClick={() => setCurrentImageIndex(index)}
                      >
                        <img src={image} alt={`Thumbnail ${index + 1}`} />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="worker-image-carousel">
                  <div className="main-image-container no-images">
                    <div className="no-images-placeholder">
                      <i className="fas fa-images"></i>
                      <p>No completed works to display</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Pricing Section */}
            {(worker.same_day_price || worker.pre_day_price) && (
              <div className="worker-pricing-card">
                <h2>Pricing</h2>
                <div className="pricing-options">
                  {worker.same_day_price && (
                    <div className="pricing-option same-day">
                      <div className="pricing-icon-wrapper">
                        <i className="fas fa-bolt"></i>
                      </div>
                      <div className="pricing-info">
                        <h3>Same Day Service</h3>
                        <p>Service today within hours</p>
                      </div>
                      <div className="pricing-price">
                        ₹{worker.same_day_price}
                      </div>
                    </div>
                  )}

                  {worker.pre_day_price && (
                    <div className="pricing-option pre-book">
                      <div className="pricing-icon-wrapper">
                        <i className="fas fa-calendar-check"></i>
                      </div>
                      <div className="pricing-info">
                        <h3>Pre-book</h3>
                        <p>Book in advance & save</p>
                      </div>
                      <div className="pricing-price">
                        ₹{worker.pre_day_price}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="worker-action-buttons">
          <button
            className="btn-book-service"
            onClick={() => navigate(`/customer/book-service/${worker.id}`)}
          >
            Book Service
          </button>
          <button
            className="btn-request"
            onClick={() => navigate(`/customer/book-service/${worker.id}`)}
          >
            Request
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default WorkerProfile;

