import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Layout from '../../components/Layout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabase';
import './Customer.css';

const ProductPayment = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
    fullName: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    phone: '',
  });

  useEffect(() => {
    const fetchProduct = async () => {
      // 1. Try localStorage
      const localProducts = JSON.parse(localStorage.getItem('products') || '[]');
      const foundLocal = localProducts.find(p => p.id === productId);

      if (foundLocal) {
        setProduct(foundLocal);
        return;
      }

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
            description: 'High-quality welding rods suitable for all types of welding work.',
            image: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=400&h=400&fit=crop',
            category: 'welds',
          });
        }
      } catch (err) {
        console.error('Error fetching product in payment:', err);
      }
    };

    fetchProduct();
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

      // Shipping info validation is still needed
      const shippingFields = ['fullName', 'address', 'city', 'state', 'pincode', 'phone'];
      const missingFields = shippingFields.filter(field => !formData[field]);

      if (missingFields.length > 0) {
        alert('Please fill in all shipping information.');
        setLoading(false);
        return;
      }

      const finalPrice = product.discount_price
        ? product.discount_price
        : (product.discount ? product.price * (1 - product.discount / 100) : product.price);

      const shippingCharge = 50;
      const totalAmount = finalPrice + shippingCharge;

      const amountInPaise = Math.round(totalAmount * 100);

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: amountInPaise,
        currency: 'INR',
        name: "HomeService",
        description: `Payment for ${product.name}`,
        handler: async (response) => {
          try {
            // Since we're not using a backend, we'll treat the response as success if the handler is called

            // Create order record in Supabase
            const { data: newOrder, error: orderError } = await supabase
              .from('orders')
              .insert([{
                customer_id: user.id,
                customer_name: user.username,
                items: [{ ...product, quantity: 1 }],
                shipping_info: {
                  fullName: formData.fullName,
                  address: formData.address,
                  city: formData.city,
                  state: formData.state,
                  pincode: formData.pincode,
                  phone: formData.phone,
                },
                payment_method: 'razorpay',
                total: totalAmount,
                status: 'paid',
                razorpay_payment_id: response.razorpay_payment_id,
              }])
              .select()
              .single();

            if (orderError) throw orderError;

            // Create confirmation notification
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
          contact: formData.phone,
        },
        theme: {
          color: "#3399cc",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (error) {
      console.error('Error initiating payment:', error);
      alert('Error initiating payment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!product) {
    return (
      <Layout>
        <div className="payment-page">
          <p>Product not found</p>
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
          <h1>Complete Payment</h1>

          <div className="booking-summary">
            <h2>Product Summary</h2>
            <div className="summary-item">
              <span>Product:</span>
              <span>{product.name}</span>
            </div>
            <div className="summary-item">
              <span>Price:</span>
              <span>Rs. {product.price}</span>
            </div>
            {(product.discount > 0 || product.discount_price) && (
              <div className="summary-item">
                <span>Discount:</span>
                <span>-Rs. {(product.price - finalPrice).toFixed(2)}</span>
              </div>
            )}
            <div className="summary-item">
              <span>Shipping:</span>
              <span>Rs. {shippingCharge}</span>
            </div>
            <div className="summary-item total">
              <span>Total:</span>
              <span>Rs. {totalAmount.toFixed(2)}</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="payment-form">
            <h2>Shipping Information</h2>

            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="John Doe"
                required
              />
            </div>

            <div className="form-group">
              <label>Address</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="123 Main St, Apt 4B"
                rows="3"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>City</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="New York"
                  required
                />
              </div>

              <div className="form-group">
                <label>State</label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  placeholder="NY"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Pincode</label>
                <input
                  type="text"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  placeholder="10001"
                  required
                />
              </div>

              <div className="form-group">
                <label>Phone</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="1234567890"
                  required
                />
              </div>
            </div>


            <button
              type="submit"
              className="btn-primary payment-btn"
              disabled={loading}
            >
              {loading ? 'Processing...' : `Pay Rs. ${totalAmount.toFixed(2)}`}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default ProductPayment;
