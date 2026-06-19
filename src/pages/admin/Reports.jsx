import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { supabase } from '../../supabase';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import './Admin.css';

const Reports = () => {
  const [reportType, setReportType] = useState('user-growth');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);

  const generateReport = async () => {
    setLoading(true);
    try {
      switch (reportType) {
        case 'user-growth':
          const { data: profiles } = await supabase
            .from('profiles')
            .select('*');

          const userTimeline = {};
          
          // Pre-fill the last 6 months to guarantee a curve
          for(let i=5; i>=0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
            const dateKey = monthNames[d.getMonth()];
            const sortKey = d.getFullYear() * 100 + d.getMonth();
            if (!userTimeline[dateKey]) userTimeline[dateKey] = { name: dateKey, customers: 0, workers: 0, sortKey };
          }

          (profiles || []).forEach(p => {
             const dateStr = p.created_at || p.createdAt;
             if (dateStr) {
               const d = new Date(dateStr);
               const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
               const dateKey = monthNames[d.getMonth()];
               const sortKey = d.getFullYear() * 100 + d.getMonth();
               
               if (!userTimeline[dateKey]) {
                  userTimeline[dateKey] = { name: dateKey, customers: 0, workers: 0, sortKey };
               }
               
               if (p.role === 'customer') userTimeline[dateKey].customers += 1;
               if (p.role === 'worker') userTimeline[dateKey].workers += 1;
             }
          });

          let chartDataUsers = Object.values(userTimeline).sort((a,b) => a.sortKey - b.sortKey);

          const totalCustomers = (profiles || []).filter(p => p.role === 'customer').length;
          const totalWorkers = (profiles || []).filter(p => p.role === 'worker').length;

          setReportData({
            title: 'User Growth & Distribution',
            description: 'Platform user statistics from database records.',
            stats: [
              { label: 'Total Customers', value: totalCustomers, color: '#316FF6' },
              { label: 'Total Workers', value: totalWorkers, color: '#00C853' },
            ],
            chart: chartDataUsers
          });
          break;

        case 'booking-trends':
          const { data: bookings } = await supabase
            .from('bookings')
            .select('status');

          const statusCounts = (bookings || []).reduce((acc, b) => {
            acc[b.status] = (acc[b.status] || 0) + 1;
            return acc;
          }, {});

          const totalBookings = bookings?.length || 1;
          const chartData = Object.entries(statusCounts).map(([status, count]) => ({
            label: status.charAt(0).toUpperCase() + status.slice(1),
            value: count,
            percentage: (count / totalBookings) * 100
          }));

          setReportData({
            title: 'Service Booking Analytics',
            description: 'Breakdown of service requests and their current statuses.',
            stats: [
              { label: 'Total Bookings', value: bookings?.length || 0, color: '#2979FF' },
              { label: 'Completed', value: statusCounts['completed'] || 0, color: '#00C853' },
              { label: 'Pending', value: statusCounts['pending'] || 0, color: '#FFAB00' },
            ],
            chart: chartData
          });
          break;

        case 'sales-performance':
          const { data: orders } = await supabase
            .from('orders')
            .select('*');

          const totalSales = (orders || []).reduce((sum, o) => sum + (Number(o.total) || 0), 0);
          const avgSales = (orders || []).length > 0 ? Math.round(totalSales / orders.length) : 0;

          const timeline = {};
          
          // Pre-fill the last 6 months to guarantee a nice visual curve
          for(let i=5; i>=0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
            const dateKey = monthNames[d.getMonth()]; // e.g. "Feb"
            const sortKey = d.getFullYear() * 100 + d.getMonth();
            if (!timeline[dateKey]) timeline[dateKey] = { name: dateKey, razorpay: 0, cod: 0, sortKey };
          }

          (orders || []).forEach(o => {
            const dateStr = o.created_at || o.createdAt;
            if (dateStr) {
               const d = new Date(dateStr);
               const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
               const dateKey = monthNames[d.getMonth()];
               const sortKey = d.getFullYear() * 100 + d.getMonth();
               
               if (!timeline[dateKey]) {
                  timeline[dateKey] = { name: dateKey, razorpay: 0, cod: 0, sortKey };
               }
               
               const method = o.payment_method?.toLowerCase() === 'razorpay' ? 'razorpay' : 'cod';
               timeline[dateKey][method] += (Number(o.total) || 0);
               timeline[dateKey].razorpay = Math.round(timeline[dateKey].razorpay * 100) / 100;
               timeline[dateKey].cod = Math.round(timeline[dateKey].cod * 100) / 100;
            }
          });

          // Sort chronologically
          let chartDataSales = Object.values(timeline).sort((a,b) => a.sortKey - b.sortKey);

          setReportData({
            title: 'Revenue & Sales Performance',
            description: 'Financial overview of product sales and transactions over time.',
            stats: [
              { label: 'Total Revenue', value: `₹${totalSales.toLocaleString()}`, color: '#00C853' },
              { label: 'Total Orders', value: orders?.length || 0, color: '#316FF6' },
              { label: 'Avg Order Value', value: `₹${avgSales}`, color: '#FF3D00' },
            ],
            chart: chartDataSales
          });
          break;

        default:
          setReportData(null);
      }
    } catch (error) {
      console.error('Error generating report:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateReport();
  }, [reportType]);

  return (
    <Layout>
      <div className="admin-reports-container">
        <header className="dashboard-hero">
          <h1>Reports & Analytics</h1>
          <p className="hero-welcome">Monitor platform growth, user engagement, and sales performance.</p>
        </header>

        <div className="report-controls">
          <div className="tab-buttons">
            <button
              className={reportType === 'user-growth' ? 'tab-btn active' : 'tab-btn'}
              onClick={() => setReportType('user-growth')}
            >
              <i className="fas fa-users"></i> User Growth
            </button>
            <button
              className={reportType === 'booking-trends' ? 'tab-btn active' : 'tab-btn'}
              onClick={() => setReportType('booking-trends')}
            >
              <i className="fas fa-chart-line"></i> Booking Trends
            </button>
            <button
              className={reportType === 'sales-performance' ? 'tab-btn active' : 'tab-btn'}
              onClick={() => setReportType('sales-performance')}
            >
              <i className="fas fa-wallet"></i> Sales Performance
            </button>
          </div>
          <button className="btn-refresh" onClick={generateReport} disabled={loading}>
            <i className={`fas fa-sync-alt ${loading ? 'fa-spin' : ''}`}></i> Refresh Data
          </button>
        </div>

        {loading ? (
          <div className="report-loading">
            <div className="loader"></div>
            <p>Gathering analytics...</p>
          </div>
        ) : reportData ? (
          <div className="report-display fade-in">
            <div className="report-header-info">
              <h2>{reportData.title}</h2>
              <p>{reportData.description}</p>
            </div>

            <div className="report-stats-grid">
              {reportData.stats.map((stat, idx) => (
                <div key={idx} className="report-stat-card" style={{ borderTop: `4px solid ${stat.color}` }}>
                  <span className="stat-label">{stat.label}</span>
                  <span className="stat-value" style={{ color: stat.color }}>{stat.value}</span>
                </div>
              ))}
            </div>

            <div className="report-visual-section">
              <h3>Visual Breakdown</h3>
              <div className="donut-chart-container">
                {reportData.chart && reportData.chart.length > 0 ? (() => {
                  const chartColors = ['#6366f1', '#f59e0b', '#ec4899', '#10b981', '#06b6d4'];
                  if (reportType === 'booking-trends') {
                    return (
                      <div style={{ width: '100%', height: 350, marginTop: '1.5rem', display: 'flex', justifyContent: 'center' }}>
                        <ResponsiveContainer width="90%" height="100%">
                          <PieChart>
                            <Tooltip 
                              contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-strong)', color: 'var(--text)', borderRadius: '8px' }}
                              itemStyle={{ color: 'var(--text)' }}
                              formatter={(value) => [`${value} Bookings`, undefined]}
                            />
                            <Legend verticalAlign="middle" align="right" layout="vertical" wrapperStyle={{ paddingLeft: '50px', fontSize: '1.1rem' }} />
                            <Pie
                              data={reportData.chart}
                              cx="45%"
                              cy="50%"
                              innerRadius={75}
                              outerRadius={130}
                              paddingAngle={3}
                              dataKey="value"
                              nameKey="label"
                              labelLine={{ stroke: 'var(--text-muted)' }}
                              label={({ name, percent }) => `${name}\n${(percent * 100).toFixed(0)}%`}
                            >
                              {reportData.chart.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                              ))}
                            </Pie>
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    );
                  } else if (reportType === 'sales-performance') {
                    // Render Recharts AreaChart
                    return (
                      <div style={{ width: '100%', height: 350, marginTop: '1.5rem' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart
                            data={reportData.chart}
                            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                          >
                            <defs>
                              <linearGradient id="colorRazorpay" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#f472b6" stopOpacity={0.6}/>
                                <stop offset="95%" stopColor="#f472b6" stopOpacity={0}/>
                              </linearGradient>
                              <linearGradient id="colorCod" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6ea8fe" stopOpacity={0.6}/>
                                <stop offset="95%" stopColor="#6ea8fe" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <XAxis 
                              dataKey="name" 
                              stroke="var(--text-muted)" 
                              tick={{fill: 'var(--text-muted)'}}
                              tickMargin={10} 
                            />
                            <YAxis 
                              stroke="var(--text-muted)" 
                              tick={{fill: 'var(--text-muted)'}}
                              tickFormatter={(value) => `₹${value.toLocaleString()}`}
                            />
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                            <Tooltip 
                              formatter={(value) => `₹${Number(value).toLocaleString()}`}
                              contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-strong)', color: 'var(--text)', borderRadius: '8px' }}
                              itemStyle={{ color: 'var(--text)' }}
                            />
                            <Legend wrapperStyle={{ paddingTop: '20px' }} />
                            <Area type="monotone" dataKey="razorpay" name="Razorpay" stroke="#f472b6" strokeWidth={3} fillOpacity={1} fill="url(#colorRazorpay)" activeDot={{ r: 6 }} />
                            <Area type="monotone" dataKey="cod" name="Cash on Delivery" stroke="#6ea8fe" strokeWidth={3} fillOpacity={1} fill="url(#colorCod)" activeDot={{ r: 6 }} />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    );
                  } else {
                    return (
                      <div style={{ width: '100%', height: 350, marginTop: '1.5rem' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={reportData.chart}
                            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                            <XAxis 
                              dataKey="name" 
                              stroke="var(--text-muted)" 
                              tick={{fill: 'var(--text-muted)'}}
                              tickMargin={10} 
                            />
                            <YAxis 
                              stroke="var(--text-muted)" 
                              tick={{fill: 'var(--text-muted)'}}
                            />
                            <Tooltip 
                              contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-strong)', color: 'var(--text)', borderRadius: '8px' }}
                              itemStyle={{ color: 'var(--text)' }}
                              cursor={{fill: 'rgba(255,255,255,0.05)'}}
                            />
                            <Legend wrapperStyle={{ paddingTop: '20px' }} />
                            <Bar dataKey="customers" name="Customers" fill="#ff9800" radius={[4, 4, 0, 0]} barSize={14} />
                            <Bar dataKey="workers" name="Workers" fill="#e91e63" radius={[4, 4, 0, 0]} barSize={14} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    );
                  }
                })() : (
                  <p className="no-data-msg">Not enough data to display visualization.</p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="no-report-selected">
            <i className="fas fa-chart-bar"></i>
            <p>Select a report type to view analytics.</p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Reports;

