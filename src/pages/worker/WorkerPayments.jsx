import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { useAuth } from '../../contexts/AuthContext';
import './Worker.css';

const WorkerPayments = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [payments, setPayments] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    const workerPayments = transactions.filter(
      t => t.workerId === user?.id || 
      (t.type === 'service_payment' && t.workerId === user?.id)
    );
    setPayments(workerPayments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  }, [user]);

  const filteredPayments = payments.filter(payment => {
    if (filter === 'all') return true;
    return payment.status === filter;
  });

  const getTotalReceived = () => {
    return filteredPayments
      .filter(p => p.status === 'completed')
      .reduce((total, p) => total + (p.amount || 0), 0);
  };

  return (
    <Layout>
      <div className="worker-payments-page">
        <h1>Worker Payments - Received Payments Detail</h1>
        
        <div className="payments-summary">
          <div className="summary-card">
            <h3>Total Received</h3>
            <p className="amount">Rs. {getTotalReceived()}</p>
          </div>
        </div>

        <div className="payments-filters">
          <div className="filter-buttons">
            <button
              className={filter === 'all' ? 'btn-filter active' : 'btn-filter'}
              onClick={() => setFilter('all')}
            >
              All
            </button>
            <button
              className={filter === 'completed' ? 'btn-filter active' : 'btn-filter'}
              onClick={() => setFilter('completed')}
            >
              Completed
            </button>
            <button
              className={filter === 'pending' ? 'btn-filter active' : 'btn-filter'}
              onClick={() => setFilter('pending')}
            >
              Pending
            </button>
          </div>
        </div>

        {filteredPayments.length === 0 ? (
          <div className="no-payments">
            <p>No payments found.</p>
          </div>
        ) : (
          <div className="payments-list">
            {filteredPayments.map(payment => (
              <div
                key={payment.id}
                className="payment-card"
                onClick={() => navigate(`/worker/payment/${payment.id}`)}
              >
                <div className="payment-header">
                  <h3>{payment.customerName || 'Customer'}</h3>
                  <span className={`status-badge ${payment.status === 'completed' ? 'status-completed' : 'status-pending'}`}>
                    {payment.status}
                  </span>
                </div>
                <div className="payment-details">
                  <p><strong>Service:</strong> {payment.serviceRendered || payment.type}</p>
                  <p><strong>Amount:</strong> Rs. {payment.amount}</p>
                  <p><strong>Date:</strong> {new Date(payment.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default WorkerPayments;

