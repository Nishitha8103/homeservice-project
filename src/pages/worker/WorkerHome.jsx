import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabase';
import WorkerHomeSlideshow from './WorkerHomeSlideshow';
import './Worker.css';

const WorkerHome = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [pendingBookings, setPendingBookings] = useState(0);

  const fetchPendingCount = async () => {
    if (!user) return;

    const { count, error } = await supabase
      .from('bookings')
      .select('*', { count: 'exact', head: true })
      .eq('worker_id', user.id)
      .eq('status', 'pending');

    if (error) {
      console.error('Error fetching pending bookings count:', error);
      return;
    }

    setPendingBookings(count || 0);
  };

  useEffect(() => {
    fetchPendingCount();

    const channel = supabase.channel('worker-home-bookings')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'bookings',
        filter: `worker_id=eq.${user?.id}`
      }, () => {
        fetchPendingCount();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  return (
    <Layout>
      <div className="worker-home">
        <div className="welcome-section">
          <h1>Welcome back!</h1>
          <p>Manage your bookings, profile, and payments from here.</p>
        </div>
        <WorkerHomeSlideshow />

        <div className="worker-options">
          {pendingBookings > 0 && (
            <div className="option-card option-card-alert" onClick={() => navigate('/worker/my-bookings')}>
              <div className="option-icon">🔔</div>
              <h2>Booking Requests</h2>
              <p className="pending-count">{pendingBookings} pending request{pendingBookings !== 1 ? 's' : ''}</p>
              <p>View new service booking requests and accept/reject</p>
            </div>
          )}
          <div className="option-card" onClick={() => navigate('/worker/my-profile')}>
            <div className="option-icon">👤</div>
            <h2>My Profile</h2>
            <p>Update your profile information and availability</p>
          </div>
          <div className="option-card" onClick={() => navigate('/worker/my-bookings')}>
            <div className="option-icon">📅</div>
            <h2>My Bookings</h2>
            <p>View and manage your service bookings</p>
          </div>
          <div className="option-card" onClick={() => navigate('/worker/transaction-history')}>
            <div className="option-icon">💰</div>
            <h2>Payments</h2>
            <p>View your payment history and details</p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default WorkerHome;
