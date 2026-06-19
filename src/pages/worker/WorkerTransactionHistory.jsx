import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabase';
import './Worker.css';

const WorkerTransactionHistory = () => {
    const { user } = useAuth();
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        const fetchTransactions = async () => {
            if (!user) return;
            setLoading(true);

            try {
                // Fetch bookings assigned to this worker
                const { data: bookingsData, error } = await supabase
                    .from('bookings')
                    .select('*')
                    .eq('worker_id', user.id)
                    .order('created_at', { ascending: false });

                if (error) throw error;

                const formatted = (bookingsData || []).map(b => ({
                    id: b.id,
                    customerName: b.customer_name || b.full_name || 'Customer',
                    service: b.profession || b.service_type || 'Service',
                    amount: b.amount || (b.status === 'same-day' ? 359 : 309),
                    date: b.created_at,
                    status: b.payment_status === 'paid' || b.status === 'paid'
                        ? 'completed'
                        : 'pending',
                    paymentMethod: b.payment_method || 'Online Payment',
                }));

                setTransactions(formatted);
            } catch (error) {
                console.error('Error fetching worker transactions:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchTransactions();
    }, [user]);

    const filteredTransactions = transactions.filter(t => {
        if (filter === 'all') return true;
        return t.status === filter;
    });

    const totalEarned = transactions
        .filter(t => t.status === 'completed')
        .reduce((sum, t) => sum + (t.amount || 0), 0);

    const getStatusClass = (status) => {
        return status === 'completed' ? 'status-completed' : 'status-pending';
    };

    return (
        <Layout>
            <div className="transaction-history-page">
                <h1>Transaction History</h1>

                {/* Summary */}
                <div className="transactions-summary-row">
                    <div className="summary-stat-card">
                        <span className="summary-icon">💰</span>
                        <div>
                            <p className="summary-label">Total Earned</p>
                            <p className="summary-value">Rs. {totalEarned}</p>
                        </div>
                    </div>
                    <div className="summary-stat-card">
                        <span className="summary-icon">✅</span>
                        <div>
                            <p className="summary-label">Completed</p>
                            <p className="summary-value">{transactions.filter(t => t.status === 'completed').length}</p>
                        </div>
                    </div>
                    <div className="summary-stat-card">
                        <span className="summary-icon">⏳</span>
                        <div>
                            <p className="summary-label">Pending</p>
                            <p className="summary-value">{transactions.filter(t => t.status === 'pending').length}</p>
                        </div>
                    </div>
                </div>

                {/* Filter Buttons */}
                <div className="transaction-filters">
                    {['all', 'completed', 'pending'].map(f => (
                        <button
                            key={f}
                            className={`btn-filter ${filter === f ? 'active' : ''}`}
                            onClick={() => setFilter(f)}
                        >
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Transaction List */}
                {loading ? (
                    <div className="no-transactions"><p>Loading transactions...</p></div>
                ) : filteredTransactions.length === 0 ? (
                    <div className="no-transactions">
                        <p>No transactions found.</p>
                    </div>
                ) : (
                    <div className="transactions-list">
                        {filteredTransactions.map(t => (
                            <div key={t.id} className="transaction-card">
                                <div className="transaction-header">
                                    <h3>{t.service}</h3>
                                    <span className={`status-badge ${getStatusClass(t.status)}`}>
                                        {t.status}
                                    </span>
                                </div>
                                <div className="transaction-details">
                                    <p><strong>Customer:</strong> {t.customerName}</p>
                                    <p><strong>Amount:</strong> Rs. {t.amount}</p>
                                    <p><strong>Date:</strong> {new Date(t.date).toLocaleString()}</p>
                                    <p><strong>Payment:</strong> {
                                        t.paymentMethod === 'cod' ? 'Cash on Delivery' :
                                            t.paymentMethod === 'razorpay' ? 'Online Payment' :
                                                t.paymentMethod
                                    }</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default WorkerTransactionHistory;
