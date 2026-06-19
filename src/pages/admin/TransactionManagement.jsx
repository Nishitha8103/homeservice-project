import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { supabase } from '../../supabase';
import './Admin.css';

const TransactionManagement = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    const fetchTransactions = async () => {
        try {
            const { data: bookingsData } = await supabase
                .from('bookings')
                .select('*')
                .or('status.eq.paid,payment_status.eq.paid');

            const { data: ordersData } = await supabase
                .from('orders')
                .select('*');

            const allTransactions = [
                ...(bookingsData || []).map(b => ({
                    id: b.payment_id || b.id,
                    type: 'Service Booking',
                    customer: b.customer_name,
                    amount: b.amount || (b.status === 'same-day' ? 359 : 309), // Fallback logic based on plan if stored or fixed
                    date: b.created_at || b.service_date,
                    method: 'Razorpay',
                    status: 'Success'
                })),
                ...(ordersData || []).map(o => ({
                    id: o.razorpay_payment_id || o.id,
                    type: 'Product Purchase',
                    customer: o.shipping_info?.name || o.shipping_info?.fullName || o.shippingInfo?.fullName || o.customerName || o.customer_name || 'Customer',
                    amount: Number(o.total),
                    date: o.created_at,
                    method: o.payment_method || 'Razorpay',
                    status: 'Success'
                }))
            ].sort((a, b) => new Date(b.date) - new Date(a.date));

            setTransactions(allTransactions);
        } catch (error) {
            console.error('Error fetching transactions:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();

        const bookingsChannel = supabase.channel('admin-transactions-bookings')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => fetchTransactions())
            .subscribe();

        const ordersChannel = supabase.channel('admin-transactions-orders')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => fetchTransactions())
            .subscribe();

        return () => {
            supabase.removeChannel(bookingsChannel);
            supabase.removeChannel(ordersChannel);
        };
    }, []);

    const filteredTransactions = filter === 'all'
        ? transactions
        : transactions.filter(t => t.type.toLowerCase().includes(filter));

    return (
        <Layout>
            <div className="admin-transactions-page">
                <header className="dashboard-hero">
                    <h1>Transaction Management</h1>
                    <p className="hero-welcome">Monitor and track all financial transactions on the platform.</p>
                </header>

                <div className="report-controls">
                    <div className="tab-buttons">
                        <button
                            className={filter === 'all' ? 'tab-btn active' : 'tab-btn'}
                            onClick={() => setFilter('all')}
                        >
                            All Transactions
                        </button>
                        <button
                            className={filter === 'service' ? 'tab-btn active' : 'tab-btn'}
                            onClick={() => setFilter('service')}
                        >
                            Service Payments
                        </button>
                        <button
                            className={filter === 'product' ? 'tab-btn active' : 'tab-btn'}
                            onClick={() => setFilter('product')}
                        >
                            Product Sales
                        </button>
                    </div>
                </div>

                <div className="users-table fade-in">
                    {loading ? (
                        <div className="report-loading"><div className="loader"></div></div>
                    ) : filteredTransactions.length === 0 ? (
                        <div className="no-applications-container">
                            <p className="no-applications">No transactions found for this category.</p>
                        </div>
                    ) : (
                        <table>
                            <thead>
                                <tr>
                                    <th>Transaction ID</th>
                                    <th>Type</th>
                                    <th>Customer</th>
                                    <th>Amount</th>
                                    <th>Date</th>
                                    <th>Method</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredTransactions.map((tx, idx) => (
                                    <tr key={idx}>
                                        <td><code className="tx-id">{tx.id.slice(-12)}</code></td>
                                        <td>
                                            <span className={`type-badge ${tx.type.includes('Product') ? 'product' : 'service'}`}>
                                                {tx.type}
                                            </span>
                                        </td>
                                        <td><strong>{tx.customer}</strong></td>
                                        <td><strong className="tx-amount">₹{tx.amount.toLocaleString()}</strong></td>
                                        <td>{new Date(tx.date).toLocaleDateString()}</td>
                                        <td>{tx.method}</td>
                                        <td>
                                            <span className="status-badge status-approved">
                                                {tx.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default TransactionManagement;
