import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import './Worker.css';

const PaymentDetail = () => {
  const { paymentId } = useParams();
  const navigate = useNavigate();
  const [payment, setPayment] = useState(null);

  useEffect(() => {
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    const foundPayment = transactions.find(t => t.id === paymentId);
    setPayment(foundPayment);
  }, [paymentId]);

  if (!payment) {
    return (
      <Layout>
        <div className="payment-detail-page">
          <p>Payment not found</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="payment-detail-page">
        <h1>Worker Payment Details</h1>
        <div className="payment-detail-card">
          <div className="detail-section">
            <h2>Payment Information</h2>
            <div className="detail-item">
              <span className="detail-label">Payment ID:</span>
              <span className="detail-value">{payment.id}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Customer Name:</span>
              <span className="detail-value">{payment.customerName || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Service Rendered:</span>
              <span className="detail-value">{payment.serviceRendered || payment.type}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Amount:</span>
              <span className="detail-value amount-large">Rs. {payment.amount}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Payment Date:</span>
              <span className="detail-value">
                {new Date(payment.createdAt).toLocaleString()}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Status:</span>
              <span className={`detail-value ${payment.status === 'completed' ? 'status-completed' : 'status-pending'}`}>
                {payment.status}
              </span>
            </div>
            {payment.paymentMethod && (
              <div className="detail-item">
                <span className="detail-label">Payment Method:</span>
                <span className="detail-value">{payment.paymentMethod}</span>
              </div>
            )}
          </div>
          <div className="payment-actions">
            <button className="btn-secondary" onClick={() => navigate(-1)}>
              Back
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default PaymentDetail;

