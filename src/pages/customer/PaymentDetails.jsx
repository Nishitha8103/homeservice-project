import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabase';
import './Customer.css';

const PaymentDetails = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [shippingInfo, setShippingInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [formData, setFormData] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
    upiId: '',
  });

  useEffect(() => {
    const fetchProduct = async () => {
      // 1. Try localStorage
      const localProducts = JSON.parse(localStorage.getItem('products') || '[]');
      const foundLocal = localProducts.find(p => p.id === productId);

      if (foundLocal) {
        setProduct(foundLocal);
      } else {
        // 2. Try Supabase
        try {
          const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('id', productId)
            .single();

          if (data) {
            const mappedProduct = {
              ...data,
              image: data.image_url || data.image,
              specifications: data.specification || data.specifications,
              discount_price: data.discount_price,
              offer: data.offer,
            };
            setProduct(mappedProduct);
          } else {
            // Fallback to sample
            setProduct({
              id: productId,
              name: 'Premium Welding Rod Set (5kg)',
              price: 1250,
              discount: 15,
              offer: 'Limited Time Offer',
              image: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=400&h=400&fit=crop',
              category: 'welds',
            });
          }
        } catch (err) {
          console.error('Error fetching product in payment details:', err);
        }
      }
    };

    fetchProduct();

    // Load shipping info from localStorage
    const savedShippingInfo = localStorage.getItem('shippingInfo');
    if (savedShippingInfo) {
      setShippingInfo(JSON.parse(savedShippingInfo));
    }
  }, [productId]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!user || !user.id) {
        alert('You must be logged in to make a payment.');
        setLoading(false);
        return;
      }

      const finalPrice = product.discount_price
        ? product.discount_price
        : (product.discount ? product.price * (1 - product.discount / 100) : product.price);

      const shippingCharge = 50;
      const totalAmount = finalPrice + shippingCharge;

      if (paymentMethod === 'cod') {
        // Handle Cash on Delivery
        const { data: newOrder, error: orderError } = await supabase
          .from('orders')
          .insert([{
            customer_id: user.id,
            customer_name: user.username,
            items: [{ ...product, quantity: 1 }],
            shipping_info: shippingInfo,
            payment_method: 'cod',
            total: totalAmount,
            status: 'placed', // Not 'paid' yet for COD
          }])
          .select()
          .single();

        if (orderError) throw orderError;

        // Save to Local Storage for immediate synchronization
        const localOrders = JSON.parse(localStorage.getItem('orders') || '[]');
        const newLocalOrder = {
          id: newOrder.id,
          customerId: user.id,
          customerName: user.username,
          items: [{ ...product, quantity: 1 }],
          shipping_info: shippingInfo,
          payment_method: 'cod',
          total: totalAmount,
          status: 'placed',
          createdAt: newOrder.created_at
        };
        localOrders.push(newLocalOrder);
        localStorage.setItem('orders', JSON.stringify(localOrders));

        // Clear shipping info
        localStorage.removeItem('shippingInfo');

        // Notification
        const allNotifications = JSON.parse(localStorage.getItem('notifications') || '[]');
        const confirmationNotification = {
          id: Date.now().toString() + '_product_cod',
          userId: user.id,
          role: 'customer',
          title: 'Order Placed (COD)',
          message: `Your order for ${product.name} (Rs. ${totalAmount.toFixed(2)}) has been placed using Cash on Delivery.`,
          createdAt: new Date().toISOString(),
        };
        allNotifications.push(confirmationNotification);
        localStorage.setItem('notifications', JSON.stringify(allNotifications));

        alert('Order placed successfully! Please pay cash on delivery.');
        navigate(`/customer/order-review/${newOrder.id}`);
        return;
      }

      // If razorpay, continue with existing flow
      const amountInPaise = Math.round(totalAmount * 100);

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: amountInPaise,
        currency: 'INR',
        name: "HomeService",
        description: `Payment for ${product.name}`,
        handler: async (response) => {
          try {
            const { data: newOrder, error: orderError } = await supabase
              .from('orders')
              .insert([{
                customer_id: user.id,
                customer_name: user.username,
                items: [{ ...product, quantity: 1 }],
                shipping_info: shippingInfo,
                payment_method: 'razorpay',
                total: totalAmount,
                status: 'paid',
                razorpay_payment_id: response.razorpay_payment_id,
              }])
              .select()
              .single();

            if (orderError) throw orderError;

            // Save to Local Storage
            const localOrders = JSON.parse(localStorage.getItem('orders') || '[]');
            const newLocalOrder = {
              id: newOrder.id,
              customerId: user.id,
              customerName: user.username,
              items: [{ ...product, quantity: 1 }],
              shipping_info: shippingInfo,
              payment_method: 'razorpay',
              total: totalAmount,
              status: 'paid',
              createdAt: newOrder.created_at,
              razorpay_payment_id: response.razorpay_payment_id
            };
            localOrders.push(newLocalOrder);
            localStorage.setItem('orders', JSON.stringify(localOrders));

            localStorage.removeItem('shippingInfo');

            const allNotifications = JSON.parse(localStorage.getItem('notifications') || '[]');
            const confirmationNotification = {
              id: Date.now().toString() + '_product_paid',
              userId: user.id,
              role: 'customer',
              title: 'Payment Successful',
              message: `Payment of Rs. ${totalAmount.toFixed(2)} for ${product.name} has been processed successfully. Your order is confirmed!`,
              createdAt: new Date().toISOString(),
            };
            allNotifications.push(confirmationNotification);
            localStorage.setItem('notifications', JSON.stringify(allNotifications));

            alert('Payment successful! Order confirmed.');
            navigate(`/customer/order-review/${newOrder.id}`);
          } catch (error) {
            console.error('Error updating order status:', error);
            alert('Payment was successful but there was an error updating your order. Please contact support.');
          }
        },
        prefill: {
          name: user.username,
          email: user.email,
        },
        theme: {
          color: "#3399cc",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error('Error initiating order:', error);
      alert('Error placing order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!product || !shippingInfo) {
    return (
      <Layout>
        <div className="payment-page">
          <p>Loading payment details...</p>
        </div>
      </Layout>
    );
  }

  const finalPrice = product.discount_price
    ? product.discount_price
    : (product.discount ? product.price * (1 - product.discount / 100) : product.price);

  const shippingCharge = 50;
  const totalAmount = finalPrice + shippingCharge;

  return (
    <Layout>
      <div className="page-background product-bg" />
      <div className="payment-page">
        <div className="payment-card">
          <h1>Final Checkout</h1>

          <div className="order-summary">
            <h2>Order Summary</h2>
            <div className="summary-product">
              <img src={product.image} alt={product.name} className="summary-product-image" />
              <div className="summary-product-details">
                <h3>{product.name}</h3>
                <p>Quantity: 1</p>
                <p className="summary-price">Rs. {finalPrice.toFixed(2)}</p>
              </div>
            </div>

            {/* Delivery Address */}
            <div className="delivery-address-summary">
              <h3>Delivery Address</h3>
              <p><strong>{shippingInfo.fullName}</strong></p>
              <p>{shippingInfo.houseNo}, {shippingInfo.roadArea}</p>
              {shippingInfo.landmark && <p>Landmark: {shippingInfo.landmark}</p>}
              <p>{shippingInfo.city}, {shippingInfo.state} - {shippingInfo.pincode}</p>
              <p>Phone: {shippingInfo.phone}</p>
            </div>

            <div className="price-breakdown">
              <div className="price-row">
                <span>Subtotal:</span>
                <span>Rs. {finalPrice.toFixed(2)}</span>
              </div>
              <div className="price-row">
                <span>Shipping:</span>
                <span>Rs. {shippingCharge}</span>
              </div>
              <div className="price-row total">
                <span>Total:</span>
                <span>Rs. {totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="payment-form">
            <h2>Payment Method</h2>

            <div
              className={`payment-method-card ${paymentMethod === 'razorpay' ? 'selected' : ''}`}
              onClick={() => setPaymentMethod('razorpay')}
            >
              <div className="method-info">
                <i className="fas fa-shield-alt"></i>
                <div>
                  <strong>Razorpay Secure Checkout</strong>
                  <p>Pay securely via UPI, Cards, NetBanking, or Wallets.</p>
                </div>
              </div>
              <div className="method-check">
                {paymentMethod === 'razorpay' && <i className="fas fa-check-circle"></i>}
              </div>
            </div>

            <div
              className={`payment-method-card ${paymentMethod === 'cod' ? 'selected' : ''}`}
              onClick={() => setPaymentMethod('cod')}
              style={{ marginTop: '15px' }}
            >
              <div className="method-info">
                <i className="fas fa-truck"></i>
                <div>
                  <strong>Cash on Delivery</strong>
                  <p>Pay with cash when your order is delivered.</p>
                </div>
              </div>
              <div className="method-check">
                {paymentMethod === 'cod' && <i className="fas fa-check-circle"></i>}
              </div>
            </div>

            <p className="payment-disclaimer" style={{ margin: '20px 0', fontSize: '13px', color: '#666' }}>
              By moving forward, you agree to our Terms of Service and Privacy Policy. Your transaction is secured with industry-standard encryption.
            </p>

            <div className="form-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigate(`/customer/shipping/${productId}`)}
              >
                Back to Shipping
              </button>
              <button
                type="submit"
                className="btn-primary payment-btn"
                disabled={loading}
              >
                {loading ? 'Processing...' : (paymentMethod === 'cod' ? 'Place Order (COD)' : `Pay Rs. ${totalAmount.toFixed(2)} NOW`)}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default PaymentDetails;
