import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { useWorkers } from '../../hooks/useWorkers';
import { useAuth } from '../../contexts/AuthContext';
import './Customer.css';

const WorkerList = () => {
  const { user } = useAuth();
  const { profession } = useParams();
  const navigate = useNavigate();

  const [searchDistrict, setSearchDistrict] = useState(user?.district || '');

  const { workers, loading, refetch } = useWorkers(profession);

  useEffect(() => {
    // Refetch workers when they update their profile
    const handleWorkerUpdates = () => {
      refetch();
    };

    window.addEventListener('userUpdated', handleWorkerUpdates);
    window.addEventListener('workerProfileUpdated', handleWorkerUpdates);

    return () => {
      window.removeEventListener('userUpdated', handleWorkerUpdates);
      window.removeEventListener('workerProfileUpdated', handleWorkerUpdates);
    };
  }, [refetch]);

  const handleViewProfile = (workerId) => {
    navigate(`/customer/worker/${workerId}`);
  };

  const handleBookNow = (workerId) => {
    navigate(`/customer/book-service/${workerId}`);
  };

  const filteredWorkers = workers.filter(worker => 
    !searchDistrict || 
    worker.district?.toLowerCase().includes(searchDistrict.toLowerCase())
  );

  return (
    <Layout>
      <div className="page-background" />
      <div className="worker-list-page">
        <div className="worker-list-header">
          <h1>{profession} Workers</h1>
          <div className="worker-search-container" style={{ marginTop: '1.5rem', marginBottom: '2rem', display: 'flex', justifyContent: 'center', width: '100%' }}>
            <input 
              type="text" 
              placeholder="Search by District (e.g., Udupi, Mangalore)..." 
              value={searchDistrict}
              onChange={(e) => setSearchDistrict(e.target.value)}
              style={{
                width: '100%',
                maxWidth: '600px',
                padding: '1rem 1.5rem',
                borderRadius: '30px',
                border: '2px solid #e2e8f0',
                fontSize: '1.1rem',
                outline: 'none',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#1a0b2e';
                e.target.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e2e8f0';
                e.target.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
              }}
            />
          </div>
        </div>
        {loading ? (
          <div className="loading-message">Loading workers...</div>
        ) : (
          <div className="worker-grid">
            {filteredWorkers.length === 0 ? (
              <p className="no-workers">No workers found in this district.</p>
            ) : (
              filteredWorkers.map(worker => (
                <div key={worker.id} className="worker-card">
                  <div className="worker-avatar">
                    {worker.profileImage ? (
                      <img src={worker.profileImage} alt={worker.username} />
                    ) : (
                      worker.username.charAt(0).toUpperCase()
                    )}
                  </div>
                  <h3>{worker.username}</h3>
                  <p className="worker-profession">{worker.profession}</p>
                  <p className="worker-location">
                    {worker.district}, {worker.state}
                  </p>
                  <div className="worker-actions">
                    <button
                      className="btn-secondary"
                      onClick={() => handleViewProfile(worker.id)}
                    >
                      View Profile
                    </button>
                    <button
                      className="btn-primary"
                      onClick={() => handleBookNow(worker.id)}
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default WorkerList;

