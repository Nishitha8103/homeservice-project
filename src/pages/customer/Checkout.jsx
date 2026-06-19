import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Layout from '../../components/Layout';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabase';
import './Customer.css';

const Checkout = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { cart, getTotal, clearCart } = useCart();
  const selectedItems = cart.filter(item => item.selected !== false);
  const [activeStep, setActiveStep] = useState(2);
  const [isPaymentStage, setIsPaymentStage] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('RAZORPAY');

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [contactInfo, setContactInfo] = useState({
    username: user?.username || 'User',
    phone: user?.phone || '+91 99999 88888'
  });

  useEffect(() => {
    const savedAddresses = JSON.parse(localStorage.getItem(`addresses_${user?.id}`) || '[]');
    setAddresses(savedAddresses);
    if (savedAddresses.length > 0) {
      setSelectedAddressId(savedAddresses[0].id);
    }

    if (user?.username) {
      setContactInfo({
        username: user.username,
        phone: user.phone || '+91 99999 88888'
      });
    }
  }, [user]);

  const handleDeliverHere = () => {
    setActiveStep(3);
  };

  const handleContinueToPayment = () => {
    setShowModal(true);
  };

  const handleAcceptModal = () => {
    setShowModal(false);
    setIsPaymentStage(true);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const subtotal = getTotal();
  const shippingCharge = 50;
  const tax = subtotal * 0.18;
  const fees = 36;
  const protectPromiseFee = 27;
  const couponDiscount = subtotal > 500 ? 100 : 0;
  const mrpDiscount = subtotal * 0.1; // 10% discount instead of 68%
  const codHandlingFee = selectedPaymentMethod === 'COD' ? 10 : 0;

  const totalAmount = subtotal + shippingCharge + tax + fees + protectPromiseFee + codHandlingFee - couponDiscount - mrpDiscount;
  const savings = mrpDiscount + couponDiscount;

  const selectedAddress = addresses.find(a => a.id === selectedAddressId);

  const handlePlaceOrder = async () => {
    if (selectedPaymentMethod === 'COD') {
      finalizeOrder('COD');
      return;
    }

    // Trigger Razorpay for online payments
    try {
      // In a real app, this would be an API call to your backend
      // For now, we'll simulate the Razorpay flow
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_placeholder',
        amount: Math.round(totalAmount * 100), // Razorpay expects amount in paise
        currency: 'INR',
        name: "HomeService",
        description: `Payment for Cart Items`,
        handler: async (response) => {
          finalizeOrder('razorpay', response.razorpay_payment_id);
        },
        prefill: {
          name: contactInfo.username,
          contact: contactInfo.phone,
        },
        theme: {
          color: "#2874f0",
        },
      };

      if (window.Razorpay) {
        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        // Fallback or alert if Razorpay script is not loaded
        console.error('Razorpay SDK not loaded');
        alert('Payment gateway is currently unavailable. Please try again later.');
      }
    } catch (error) {
      console.error('Error initiating payment:', error);
      alert('Error initiating payment. Please try again.');
    }
  };

  const finalizeOrder = async (method, paymentId = null) => {
    try {
      if (!selectedAddress) {
        alert('Please select a delivery address');
        return;
      }

      const { data: newOrder, error: orderError } = await supabase
        .from('orders')
        .insert([{
          customer_id: user?.id || null,
          customer_name: contactInfo.username,
          items: selectedItems,
          shipping_info: selectedAddress,
          total: totalAmount,
          payment_method: method,
          razorpay_payment_id: paymentId,
          status: 'placed'
        }])
        .select()
        .single();

      if (orderError) throw orderError;

      clearCart();
      navigate(`/customer/order-review/${newOrder.id}`);
    } catch (error) {
      console.error('Error finalizing order:', error);
      alert(`Failed to place order: ${error.message || 'Please try again.'}`);
    }
  };

  if (isPaymentStage) {
    return (
      <Layout>
        <div className="checkout-page-v2 payment-view-container" style={{ marginTop: '20px' }}>
          {/* Left Column - Payment Options */}
          <div className="payment-left-pane">
            <div className="checkout-step-header active" style={{ borderRadius: '2px 2px 0 0' }}>
              <span className="step-title" style={{ paddingLeft: '20px' }}>Complete Payment</span>
            </div>

            {/* Razorpay Option */}
            <div className={`payment-option-item ${selectedPaymentMethod === 'RAZORPAY' ? 'selected' : ''}`} onClick={() => setSelectedPaymentMethod('RAZORPAY')}>
              <input type="radio" checked={selectedPaymentMethod === 'RAZORPAY'} onChange={() => setSelectedPaymentMethod('RAZORPAY')} className="address-radio" />
              <div className="payment-text-content">
                <div className="payment-main-label">Online Payment (Razorpay)</div>
                <div className="payment-sub-label">Pay securely using Cards, UPI, NetBanking, or Wallets</div>

                {selectedPaymentMethod === 'RAZORPAY' && (
                  <div className="payment-form-container">
                    <button className="payment-yellow-btn" style={{ width: '100%', background: '#2874f0' }} onClick={handlePlaceOrder}>
                      Proceed to Pay ₹{totalAmount.toFixed(0)}
                    </button>
                  </div>
                )}
              </div>
            </div>


            {/* COD Option */}
            <div className={`payment-option-item ${selectedPaymentMethod === 'COD' ? 'selected' : ''}`} onClick={() => setSelectedPaymentMethod('COD')}>
              <input type="radio" checked={selectedPaymentMethod === 'COD'} onChange={() => setSelectedPaymentMethod('COD')} className="address-radio" />
              <div className="payment-text-content">
                <div className="payment-main-label">Cash on Delivery</div>

                {selectedPaymentMethod === 'COD' && (
                  <div className="cod-message-box">
                    <p style={{ marginBottom: '15px' }}>Fee of ₹10 will be charged for COD orders.</p>
                    <button className="payment-yellow-btn" style={{ width: '100%' }} onClick={handlePlaceOrder}>
                      Place Order
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Detailed Sidebar */}
          <div className="checkout-right-column">
            <div className="price-details-card">
              <div className="price-details-title">Price Details</div>
              <div className="price-details-content">
                <div className="price-item">
                  <span>Price ({selectedItems.length} items)</span>
                  <span>₹{subtotal.toFixed(0)}</span>
                </div>
                <div className="price-item">
                  <span>Delivery Charges</span>
                  <span>₹{shippingCharge}</span>
                </div>
                <div className="price-item">
                  <span>Tax (GST 18%)</span>
                  <span>₹{tax.toFixed(0)}</span>
                </div>
              </div>

              <div className="total-payable-row" style={{ borderTop: '1px dashed #e0e0e0', marginTop: '15px' }}>
                <span>Total Amount</span>
                <span>₹{totalAmount.toFixed(0)}</span>
              </div>

              <div style={{ padding: '15px', background: '#e7f7e9', margin: '0 -15px -15px -15px', color: '#388e3c', fontSize: '14px', fontWeight: 'bold' }}>
                Your Total Savings on this order ₹{savings.toFixed(0)}
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="checkout-page-v2" style={{ marginTop: '20px' }}>
        {/* Left Column - Steps */}
        <div className="checkout-left-column">

          {/* Step 1: LOGIN */}
          <div className="checkout-step-container">
            <div className={`checkout-step-header ${activeStep === 1 ? 'active' : 'completed'}`}>
              <span className="step-number">1</span>
              <span className="step-title">{activeStep === 1 ? 'LOGIN OR SIGNUP' : 'LOGIN'}</span>
              {activeStep !== 1 && <span style={{ marginLeft: 'auto', fontWeight: 'bold', color: '#2874f0' }}>✓</span>}
            </div>
            <div className="step-content">
              {activeStep === 1 ? (
                <div style={{ padding: '20px' }}>
                  <div style={{ marginBottom: '20px' }}>
                    <div style={{ fontSize: '14px', color: '#878787' }}>Logged in as</div>
                    <div style={{ fontSize: '16px', fontWeight: '600' }}>{contactInfo.username} ({contactInfo.phone})</div>
                  </div>
                  <button
                    style={{ background: '#fb641b', color: '#fff', border: 'none', padding: '10px 20px', fontWeight: 'bold', cursor: 'pointer', borderRadius: '2px' }}
                    onClick={() => setActiveStep(2)}
                  >
                    CONTINUE TO CHECKOUT
                  </button>
                  <div style={{ marginTop: '15px' }}>
                    <span style={{ fontSize: '12px', color: '#878787', cursor: 'pointer' }} onClick={handleLogout}>Logout & Sign in to another account</span>
                  </div>
                </div>
              ) : (
                <div className="login-info-summary" style={{ padding: 0 }}>
                  <div className="user-details-text">
                    <span className="user-name-bold">{contactInfo.username}</span>
                    <span style={{ marginLeft: '10px' }}>+91 {contactInfo.phone}</span>
                  </div>
                  <button className="change-btn" onClick={() => setActiveStep(1)}>CHANGE</button>
                </div>
              )}
            </div>
          </div>

          {/* Step 2: DELIVERY ADDRESS */}
          <div className="checkout-step-container">
            <div className={`checkout-step-header ${activeStep === 2 ? 'active' : 'inactive'}`}>
              <span className="step-number">2</span>
              <span className="step-title">Delivery Address</span>
            </div>

            {activeStep === 2 && (
              <div className="step-content" style={{ padding: '10px 0' }}>
                <div className="checkout-address-selector">
                  {addresses.map(addr => (
                    <div
                      key={addr.id}
                      className={`address-card-selectable ${selectedAddressId === addr.id ? 'selected' : ''}`}
                      onClick={() => setSelectedAddressId(addr.id)}
                    >
                      <input
                        type="radio"
                        name="address-select"
                        checked={selectedAddressId === addr.id}
                        className="address-radio"
                        onChange={() => setSelectedAddressId(addr.id)}
                      />
                      <div className="address-card-info">
                        <div className="address-card-head">
                          <span className="address-user-name">{addr.name}</span>
                          <span className="address-badge-small">{addr.type}</span>
                          <span className="address-user-phone">{addr.phone}</span>
                        </div>
                        <div className="address-text-body">
                          {addr.addressLine}, {addr.locality}, {addr.city}, {addr.state} - {addr.pincode}
                        </div>
                        {selectedAddressId === addr.id && (
                          <button className="deliver-here-btn-large" onClick={handleDeliverHere}>DELIVER HERE</button>
                        )}
                      </div>
                      <span className="address-edit-link">EDIT</span>
                    </div>
                  ))}

                  <div className="add-address-btn-card" onClick={() => navigate('/customer/addresses')} style={{ marginTop: '10px' }}>
                    <span style={{ fontSize: '20px' }}>+</span>
                    Add a new address
                  </div>
                </div>
              </div>
            )}

            {activeStep > 2 && selectedAddress && (
              <div className="step-content">
                <div className="login-info-summary" style={{ padding: 0 }}>
                  <div className="user-details-text">
                    <span className="user-name-bold">{selectedAddress.name}</span>
                    <span style={{ marginLeft: '10px' }}>{selectedAddress.addressLine}, {selectedAddress.city}...</span>
                  </div>
                  <button className="change-btn" onClick={() => setActiveStep(2)}>CHANGE</button>
                </div>
              </div>
            )}
          </div>

          {/* Step 3: ORDER SUMMARY */}
          <div className="checkout-step-container">
            <div className={`checkout-step-header ${activeStep === 3 ? 'active' : 'inactive'}`}>
              <span className="step-number">3</span>
              <span className="step-title">Order Summary</span>
            </div>
            {activeStep === 3 && (
              <div className="step-content" style={{ padding: '0 20px 20px' }}>
                <div className="order-items-list">
                  {selectedItems.map(item => (
                    <div key={item.id} className="order-item-checkout" style={{ padding: '20px 0', borderBottom: '1px solid #f0f0f0' }}>
                      <img src={item.image} alt={item.name} style={{ width: '80px', height: '80px', objectFit: 'contain' }} />
                      <div className="item-details" style={{ marginLeft: '20px' }}>
                        <div className="item-name-checkout" style={{ fontSize: '16px' }}>{item.name}</div>
                        <div style={{ color: '#878787', fontSize: '14px', marginTop: '5px' }}>Qty: {item.quantity}</div>
                      </div>
                      <div className="item-price-checkout text-right" style={{ flex: 1, fontWeight: 'bold' }}>
                        Rs. {(item.price * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                  <button className="deliver-here-btn-large" style={{ background: '#fb641b', padding: '15px 60px' }} onClick={handleContinueToPayment}>
                    PROCEED TO PAYMENT
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Pricing Sidebar (Simple Version for Step 1-3) */}
        <div className="checkout-right-column">
          <div className="price-details-card">
            <div className="price-details-title">Price Details</div>
            <div className="price-details-content">
              <div className="price-item">
                <span>Price ({selectedItems.length} items)</span>
                <span>Rs. {subtotal.toFixed(2)}</span>
              </div>
              <div className="price-item">
                <span>Delivery Charges</span>
                <span style={{ color: '#388e3c' }}>Rs. {shippingCharge}</span>
              </div>
              <div className="price-item">
                <span>Tax (GST 18%)</span>
                <span>Rs. {tax.toFixed(2)}</span>
              </div>
            </div>
            <div className="total-payable-row">
              <span>Total Payable</span>
              <span>Rs. {(subtotal + shippingCharge + tax).toFixed(2)}</span>
            </div>
            <div className="savings-text" style={{ color: '#388e3c', fontWeight: '600' }}>
              Your Total Savings on this order Rs. {savings.toFixed(2)}
            </div>

            {/* Sidebar Payment/Continue Button */}
            {activeStep >= 2 && (
              <button
                className="deliver-here-btn-large"
                style={{
                  background: '#fb641b',
                  width: 'calc(100% - 30px)',
                  margin: '15px',
                  padding: '12px',
                  borderRadius: '2px',
                  fontWeight: 'bold'
                }}
                onClick={activeStep === 2 ? handleDeliverHere : handleContinueToPayment}
              >
                {activeStep === 2 ? 'CONTINUE' : 'PLACE ORDER'}
              </button>
            )}
          </div>

          <div className="checkout-footer-info">
            <span className="secure-icon">🛡️</span>
            <span style={{ fontSize: '11px' }}>Safe and Secure Payments. Easy returns. 100% Authentic products.</span>
          </div>

          <div className="legal-text">
            By continuing with the order, you confirm that you are above 18 years of age, and you agree to the Home Genie <a href="#" className="legal-links">Terms of Use</a> and <a href="#" className="legal-links">Privacy Policy</a>
          </div>
        </div>
      </div>

      {/* Open Box Delivery Modal */}
      {showModal && (
        <div className="checkout-modal-overlay">
          <div className="checkout-modal-content">
            <div className="modal-close-btn" onClick={() => setShowModal(false)}>×</div>
            <div className="modal-header-banner">
              <span style={{ fontSize: '24px' }}>📦</span>
              <div className="modal-title-text" style={{ color: '#212121' }}>Rest assured with open box delivery</div>
            </div>

            <div className="modal-body">
              <div className="modal-product-strip">
                {selectedItems.map(item => (
                  <img key={item.id} src={item.image} alt={item.name} className="modal-prod-img" />
                ))}
              </div>

              <div className="modal-checklist">
                <div className="checklist-item">
                  <div className="checklist-icon-circle" style={{ background: '#fff9e6' }}>📋</div>
                  <div className="checklist-text">Ask the Agent to open the package in front of you, check for Damages, Parts Missing or Wrong Item</div>
                </div>
                <div className="checklist-item">
                  <div className="checklist-icon-circle" style={{ background: '#fff9e6' }}>🛡️</div>
                  <div className="checklist-text">Share the OTP after checking the product for these issues</div>
                </div>
                <div className="checklist-item">
                  <div className="checklist-icon-circle" style={{ background: '#fff9e6' }}>⚠️</div>
                  <div className="checklist-text">After OTP is shared, Returns will NOT be accepted for "Working condition" of the product.</div>
                </div>
              </div>

              <div style={{ fontSize: '11px', color: '#878787', marginTop: '30px' }}>
                Orders placed with '1 Day Delivery' option, will not have open-box delivery. "Working condition" of the product will not be verified during delivery.
              </div>
            </div>

            <div className="modal-footer">
              <button className="accept-continue-btn" onClick={handleAcceptModal}>Accept & Continue</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Checkout;
