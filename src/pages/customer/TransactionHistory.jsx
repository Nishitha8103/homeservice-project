import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabase';
import './Customer.css';

const TransactionHistory = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    const fetchTransactions = async () => {
      if (!user) return;

      try {
        const { data: bookingsData } = await supabase
          .from('bookings')
          .select('*')
          .eq('customer_id', user.id);

        const { data: ordersData } = await supabase
          .from('orders')
          .select('*')
          .eq('customer_id', user.id);

        const allTransactions = [
          ...(bookingsData || []).map(b => ({
            id: b.id,
            type: 'service_payment',
            amount: b.amount || (b.status === 'same-day' ? 359 : 309),
            createdAt: b.created_at,
            status: b.status === 'paid' || b.payment_status === 'paid' ? 'completed' : 'pending',
            paymentMethod: 'razorpay',
            serviceName: b.profession
          })),
          ...(ordersData || []).map(o => ({
            id: o.id,
            type: 'product_purchase',
            amount: Number(o.total),
            createdAt: o.created_at,
            status: 'completed', // Assuming orders are completed if in table
            paymentMethod: o.payment_method || 'razorpay',
            itemsCount: o.items?.length || 0
          }))
        ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        setTransactions(allTransactions);
      } catch (error) {
        console.error('Error fetching transactions:', error);
      }
    };

    fetchTransactions();
  }, [user]);

  const getTransactionType = (type) => {
    switch (type) {
      case 'product_purchase':
        return 'Product Purchase';
      case 'product_to_service':
        return 'Product to Service';
      case 'service_payment':
        return 'Service Payment';
      default:
        return type;
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'completed':
        return 'status-completed';
      case 'pending':
        return 'status-pending';
      case 'failed':
        return 'status-rejected';
      default:
        return 'status-pending';
    }
  };

  return (
    <Layout>
      <div className="page-background product-bg" />
      <div className="transaction-history-page">
        <h1>Transaction History</h1>
        {transactions.length === 0 ? (
          <div className="no-transactions">
            <p>No transactions found.</p>
          </div>
        ) : (
          <div className="transactions-list">
            {transactions.map(transaction => (
              <div key={transaction.id} className="transaction-card">
                <div className="transaction-header">
                  <h3>{getTransactionType(transaction.type)}</h3>
                  <span className={`status-badge ${getStatusClass(transaction.status)}`}>
                    {transaction.status}
                  </span>
                </div>
                <div className="transaction-details">
                  <p><strong>Amount:</strong> Rs. {transaction.amount}</p>
                  <p><strong>Date:</strong> {new Date(transaction.createdAt).toLocaleString()}</p>
                  {transaction.paymentMethod && (
                    <p><strong>Payment Method:</strong> {
                      transaction.paymentMethod === 'cod' ? 'Cash on Delivery' :
                        transaction.paymentMethod === 'card' ? 'Credit/Debit Card' :
                          transaction.paymentMethod === 'razorpay' ? 'Online Payment' : transaction.paymentMethod
                    }</p>
                  )}
                  {transaction.serviceName && (
                    <p><strong>Service:</strong> {transaction.serviceName}</p>
                  )}
                  {transaction.itemsCount > 0 && (
                    <p><strong>Items:</strong> {transaction.itemsCount}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default TransactionHistory;

