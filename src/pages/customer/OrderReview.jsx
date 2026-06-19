import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { supabase } from '../../supabase';
import './Customer.css';

const OrderReview = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    const fetchOrder = async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('id', orderId)
        .single();

      if (error) {
        console.error('Error fetching order:', error);
        return;
      }
      setOrder(data);
    };

    fetchOrder();
  }, [orderId]);

  if (!order) {
    return (
      <Layout>
        <div className="order-review-page">
          <p>Order not found</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="page-background product-bg" />
      <div className="order-review-page">
        <div className="order-confirmation-card">
          <div className="success-icon">✓</div>
          <h1>Order Placed Successfully!</h1>
          <p className="confirmation-message">
            Your order has been confirmed and will be processed shortly.
          </p>

          <div className="order-details">
            <h2>Order Details</h2>
            <div className="detail-item">
              <span className="detail-label">Order ID:</span>
              <span className="detail-value">{order.id}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Order Date:</span>
              <span className="detail-value">
                {new Date(order.created_at).toLocaleDateString()}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Payment Method:</span>
              <span className="detail-value">
                {order.payment_method === 'COD' ? 'Cash on Delivery' :
                  order.payment_method === 'razorpay' ? 'Online Payment' : order.payment_method}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Total Amount:</span>
              <span className="detail-value">Rs. {order.total}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Status:</span>
              <span className="detail-value status-pending">{order.status}</span>
            </div>
          </div>

          <div className="order-items-review">
            <h3>Order Items</h3>
            {order.items.map(item => (
              <div key={item.id} className="order-item-review">
                <span>{item.name} x {item.quantity}</span>
                <span>Rs. {item.price * item.quantity}</span>
              </div>
            ))}
          </div>

          <div className="confirmation-actions">
            <button
              className="btn-primary"
              onClick={() => navigate('/customer/transaction-history')}
            >
              View Transaction History
            </button>
            <button
              className="btn-secondary"
              onClick={() => navigate('/customer/home')}
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default OrderReview;

