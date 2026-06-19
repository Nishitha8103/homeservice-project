import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { supabase } from '../../supabase';
import DataMigration from '../../components/DataMigration';
import './Admin.css';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalWorkers: 0,
    activeBookings: 0,
    totalSales: 0,
  });
  const [recentApplications, setRecentApplications] = useState([]);
  const [showMigrationTool, setShowMigrationTool] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { count: customerCount } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('role', 'customer');

        const { count: workerCount } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('role', 'worker');

        const { data: pendingWorkers } = await supabase
          .from('profiles')
          .select('*')
          .eq('role', 'worker')
          .eq('status', 'pending')
          .limit(5);

        // Fetch active bookings from Supabase
        const { data: activeBookingsData } = await supabase
          .from('bookings')
          .select('id')
          .or('status.eq.accepted,status.eq.pending');

        // Read product orders from localStorage (same source as ProductOrders page)
        // Only count non-cancelled orders as actual sales
        const localOrders = JSON.parse(localStorage.getItem('orders') || '[]');
        const calculateTotalSales = () => {
          return localOrders
            .filter(order => order.status !== 'cancelled')
            .reduce((sum, order) => sum + (Number(order.total) || 0), 0);
        };

        setStats({
          totalCustomers: customerCount || 0,
          totalWorkers: workerCount || 0,
          activeBookings: activeBookingsData?.length || 0,
          totalSales: calculateTotalSales(),
        });

        setRecentApplications(pendingWorkers || []);
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      }
    };

    fetchStats();

    // Set up real-time subscriptions
    const profilesChannel = supabase.channel('admin-profiles-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => fetchStats())
      .subscribe();

    const bookingsChannel = supabase.channel('admin-bookings-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => fetchStats())
      .subscribe();

    // Orders are in localStorage, so no Supabase channel needed for orders

    return () => {
      supabase.removeChannel(profilesChannel);
      supabase.removeChannel(bookingsChannel);
    };
  }, []);

  const quickAccessItems = [
    {
      title: 'User Management',
      description: 'Manage customers and workers',
      icon: '👥',
      path: '/admin/users',
      color: 'var(--primary)'
    },
    {
      title: 'Services & Products',
      description: 'Update catalog and categories',
      icon: '🛠️',
      path: '/admin/services-products',
      color: 'var(--secondary)'
    },
    {
      title: 'Reports & Analytics',
      description: 'View sales and platform growth',
      icon: '📊',
      path: '/admin/reports',
      color: 'var(--accent)'
    },
    {
      title: 'Transactions',
      description: 'Review payments and transfers',
      icon: '💳',
      path: '/admin/transactions',
      color: 'var(--warning)'
    },
    {
      title: 'Product Orders',
      description: 'View customer purchase details',
      icon: '💰',
      path: '/admin/product-orders',
      color: 'var(--success)'
    },
    {
      title: 'System Settings',
      description: 'Configure platform parameters',
      icon: '⚙️',
      path: '/admin/settings',
      color: 'var(--text-muted)'
    }
  ];

  return (
    <Layout>
      <div className="admin-dashboard">
        <header className="dashboard-hero">
          <h1>Admin Dashboard</h1>
          <p className="hero-welcome">Welcome back, Administrator. Here's what's happening today.</p>
        </header>

        {showMigrationTool && (
          <DataMigration onClose={() => setShowMigrationTool(false)} />
        )}

        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Customers</h3>
            <p className="stat-value">{stats.totalCustomers}</p>
          </div>
          <div className="stat-card">
            <h3>Total Workers</h3>
            <p className="stat-value">{stats.totalWorkers}</p>
          </div>
          <div className="stat-card">
            <h3>Active Bookings</h3>
            <p className="stat-value">{stats.activeBookings}</p>
          </div>
          <div className="stat-card">
            <h3>Total Sales</h3>
            <p className="stat-value">Rs. {stats.totalSales.toLocaleString()}</p>
          </div>
        </div>

        <div className="dashboard-sections">
          <section className="quick-access">
            <h2>Quick Access</h2>
            <div className="access-grid">
              {quickAccessItems.map((item, index) => (
                <div
                  key={index}
                  className="access-card"
                  onClick={() => navigate(item.path)}
                >
                  <div className="access-icon">{item.icon}</div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="recent-applications">
            <h2>Pending Worker Approvals</h2>
            {recentApplications.length === 0 ? (
              <div className="no-applications-container">
                <p className="no-applications">All caught up! No pending applications.</p>
              </div>
            ) : (
              <div className="applications-list">
                {recentApplications.map(worker => (
                  <div key={worker.id} className="application-card">
                    <div className="application-info">
                      <h4>{worker.full_name || worker.username || worker.email?.split('@')[0] || 'Unknown'}</h4>
                      <p>{worker.profession} • {worker.district}</p>
                    </div>
                    <button
                      className="btn-primary-small"
                      onClick={() => navigate('/admin/users')}
                    >
                      Review
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;
