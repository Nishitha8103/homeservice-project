import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Layout from '../../components/Layout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabase';
import './Customer.css';

// Service category information
const serviceCategories = {
  plumber: {
    title: 'Plumbing Service',
    description: 'Upgrade and maintain your home\'s water systems with our reliable plumbing services! Our experienced plumbers at Homeeaze handle everything from fixing leaks and clogged drains to installing pipes, taps, and sanitary fittings. Whether it\'s a minor repair or a complete plumbing setup for a new space, we ensure durable solutions, proper fittings, and leak-free performance. Book our Plumbing Service now for hassle-free and professional care for your home.'
  },
  welder: {
    title: 'Welding Service',
    description: 'Ensure strong, precise, and long-lasting metal work with our expert welding services! Our skilled welders at Homeeaze specialize in all types of welding jobs, including gates, grills, railings, frames, and structural repairs. Whether it\'s a new fabrication or fixing damaged metal work, we deliver secure joints, clean finishing, and dependable results. Book our Welding Service now for high-quality and reliable metal solutions.'
  },
  electrician: {
    title: 'Electrician Service',
    description: 'Keep your home safe and powered with our professional electrician services! Our certified electricians at Homeeaze handle wiring, switchboards, lighting installation, appliance connections, and electrical repairs with complete safety and precision. Whether you\'re upgrading your electrical setup or fixing an issue, we ensure efficient performance and compliance with safety standards. Book our Electrician Service now for dependable and worry-free electrical solutions.'
  },
  painter: {
    title: 'Painting Service',
    description: 'Refresh and transform your space with our expert painting services! Our professional painters at Homeeaze specialize in interior and exterior painting, wall finishing, and surface preparation to deliver a smooth and long-lasting finish. Whether it\'s a full home makeover or a single-room update, we use quality paints and skilled techniques for stunning results. Book our Painting Service now to give your home a clean, vibrant, and beautiful look.'
  }
};

// Helper function to get service info based on profession
const getServiceInfo = (profession) => {
  if (!profession) {
    return {
      title: 'Service',
      description: 'Book our professional service for your home needs.'
    };
  }

  const professionKey = profession.toLowerCase().trim();

  // Check for exact matches or partial matches
  for (const [key, value] of Object.entries(serviceCategories)) {
    if (professionKey.includes(key) || key.includes(professionKey)) {
      return value;
    }
  }

  // Default fallback
  return {
    title: `${profession} Service`,
    description: `Book our professional ${profession.toLowerCase()} service for your home needs.`
  };
};

const BookService = () => {
  const { workerId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [worker, setWorker] = useState(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Multi-step state
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedPlan, setSelectedPlan] = useState(null); // 'same-day' or 'pre-book'

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    serviceDate: '',
    serviceTime: '',
    address: '',
    description: '',
    workerCount: 1,
  });

  const loadWorkerData = async () => {
    try {
      // Fetch from profiles and worker_profiles
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', workerId)
        .eq('role', 'worker')
        .single();

      const { data: workerProfileData, error: workerProfileError } = await supabase
        .from('worker_profiles')
        .select('*')
        .eq('user_id', workerId)
        .single();

      if (profileError && workerProfileError) {
        console.error('Error loading worker from Supabase:', profileError, workerProfileError);
        // Fallback to localStorage
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const foundWorker = users.find(u => u.id === workerId && u.role === 'worker');
        setWorker(foundWorker);
      } else {
        // Map Supabase data to worker format
        const mappedWorker = {
          id: workerId,
          username: workerProfileData?.full_name || profileData?.full_name || profileData?.username || profileData?.email?.split('@')[0] || 'Worker',
          profession: workerProfileData?.profession || profileData?.profession,
          state: profileData?.state || '',
          district: profileData?.district || '',
          profileImage: workerProfileData?.profile_image || profileData?.profile_image || profileData?.profileImage || '',
          email: profileData?.email,
          contact: workerProfileData?.contact || '',
          services: workerProfileData?.services || '',
          age: workerProfileData?.age || '',
          availability: workerProfileData?.availability !== undefined ? workerProfileData.availability : (profileData?.availability !== undefined ? profileData.availability : true),
          availabilityStart: workerProfileData?.availability_start || '09:00',
          availabilityEnd: workerProfileData?.availability_end || '17:00',
          same_day_price: workerProfileData?.same_day_price,
          pre_day_price: workerProfileData?.pre_day_price,
        };
        setWorker(mappedWorker);
      }
    } catch (err) {
      console.error('Error loading worker:', err);
      // Fallback to localStorage
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const foundWorker = users.find(u => u.id === workerId && u.role === 'worker');
      setWorker(foundWorker);
    }
  };

  useEffect(() => {
    loadWorkerData();

    // Listen for worker profile updates
    window.addEventListener('userUpdated', loadWorkerData);

    return () => {
      window.removeEventListener('userUpdated', loadWorkerData);
    };
  }, [workerId]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    // Validate user is logged in
    if (!user || !user.id) {
      setError('You must be logged in to book a service. Please login again.');
      setIsSubmitting(false);
      return;
    }

    // Validate worker exists
    if (!worker || !worker.id) {
      setError('Worker information is missing. Please try again.');
      setIsSubmitting(false);
      return;
    }

    // Validate form data
    if (!formData.serviceDate || !formData.serviceTime || !formData.address.trim()) {
      setError('Please fill in all required fields.');
      setIsSubmitting(false);
      return;
    }

    try {
      const amountInPaise = Math.round(totalPrice * 100);

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: amountInPaise,
        currency: 'INR',
        name: "HomeService",
        description: `Booking for ${worker.profession}`,
        handler: async (response) => {
          try {
            const { data: newBooking, error: bookingError } = await supabase
              .from('bookings')
              .insert([{
                customer_id: user.id,
                customer_name: formData.fullName || user.username,
                customer_phone: formData.phone,
                worker_id: workerId,
                worker_name: worker.username,
                profession: worker.profession,
                service_date: formData.serviceDate,
                service_time: formData.serviceTime,
                address: formData.address.trim(),
                description: formData.description.trim(),
                status: 'paid',
                payment_id: response.razorpay_payment_id,
                payment_status: 'paid',
                amount: totalPrice
              }])
              .select()
              .single();

            if (bookingError) throw bookingError;

            // Save to Local Storage
            const localBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
            const newLocalBooking = {
              id: newBooking.id,
              customerId: user.id,
              customerName: formData.fullName || user.username,
              workerId: workerId,
              workerName: worker.username,
              profession: worker.profession,
              serviceDate: formData.serviceDate,
              serviceTime: formData.serviceTime,
              address: formData.address.trim(),
              description: formData.description.trim(),
              status: 'paid',
              paymentStatus: 'paid',
              amount: totalPrice,
              createdAt: newBooking.created_at
            };
            localBookings.push(newLocalBooking);
            localStorage.setItem('bookings', JSON.stringify(localBookings));

            // Notifications - keeping local for now
            const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
            const workerNotification = {
              id: Date.now().toString() + '_notif',
              userId: workerId,
              role: 'worker',
              title: 'New Paid Booking',
              message: `You have a new paid booking from ${user.username} for ${worker.profession} service on ${new Date(formData.serviceDate).toLocaleDateString()} at ${formData.serviceTime}`,
              createdAt: new Date().toISOString(),
            };
            notifications.push(workerNotification);

            const customerNotification = {
              id: Date.now().toString() + '_cust_notif',
              userId: user.id,
              role: 'customer',
              title: 'Booking Confirmed & Paid',
              message: `Your booking for ${worker.profession} service with ${worker.username} is confirmed and paid. Success!`,
              createdAt: new Date().toISOString(),
            };
            notifications.push(customerNotification);
            localStorage.setItem('notifications', JSON.stringify(notifications));

            navigate(`/customer/booking-confirmation/${newBooking.id}`);
          } catch (error) {
            console.error('Error updating booking status:', error);
            alert('Payment was successful but there was an error confirming your booking. Please contact support.');
            setIsSubmitting(false);
          }
        },
        prefill: {
          name: user.username,
          email: user.email,
          contact: user.phone || '',
        },
        theme: {
          color: "#316FF6",
        },
        modal: {
          ondismiss: () => {
            setIsSubmitting(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (error) {
      console.error('Error initiating payment:', error);
      setError('Error initiating payment. Please try again.');
      setIsSubmitting(false);
    }
  };

  const handleRequest = async () => {
    setError('');
    setIsSubmitting(true);

    // Validate user is logged in
    if (!user || !user.id) {
      setError('You must be logged in to request a service. Please login.');
      setIsSubmitting(false);
      return;
    }

    // Validate worker exists
    if (!worker || !worker.id) {
      setError('Worker information is missing.');
      setIsSubmitting(false);
      return;
    }

    // Validate form data
    if (!formData.fullName.trim() || !formData.phone.trim() || !formData.serviceDate || !formData.serviceTime || !formData.address.trim() || !formData.description.trim()) {
      setError('Please fill in all required fields.');
      setIsSubmitting(false);
      return;
    }

    try {
      const { data: newBooking, error: bookingError } = await supabase
        .from('bookings')
        .insert([{
          customer_id: user.id,
          customer_name: formData.fullName,
          customer_phone: formData.phone,
          worker_id: workerId,
          worker_name: worker.username,
          profession: worker.profession,
          service_date: formData.serviceDate,
          service_time: formData.serviceTime,
          address: formData.address.trim(),
          description: formData.description.trim(),
          status: 'pending',
          payment_status: 'unpaid',
          amount: totalPrice
        }])
        .select()
        .single();

      if (bookingError) throw bookingError;

      // Save to Local Storage for better status persistence and offline access
      const localBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
      const newLocalBooking = {
        id: newBooking.id,
        customerId: user.id,
        customerName: formData.fullName,
        workerId: workerId,
        workerName: worker.username,
        profession: worker.profession,
        serviceDate: formData.serviceDate,
        serviceTime: formData.serviceTime,
        address: formData.address.trim(),
        description: formData.description.trim(),
        status: 'pending',
        paymentStatus: 'unpaid',
        amount: totalPrice,
        createdAt: newBooking.created_at
      };
      localBookings.push(newLocalBooking);
      localStorage.setItem('bookings', JSON.stringify(localBookings));

      // Notification for worker
      const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
      const workerNotification = {
        id: Date.now().toString() + '_req_notif',
        userId: workerId,
        role: 'worker',
        type: 'booking_request',
        title: 'New Service Request',
        message: `You have a new service request from ${user.username} for ${worker.profession} on ${new Date(formData.serviceDate).toLocaleDateString()}`,
        createdAt: new Date().toISOString(),
      };
      notifications.push(workerNotification);

      const customerNotification = {
        id: Date.now().toString() + '_req_cust_notif',
        userId: user.id,
        role: 'customer',
        type: 'booking_request_sent',
        bookingId: newBooking.id, // Metadata for cancellation
        workerId: workerId,
        workerName: worker.username,
        profession: worker.profession,
        title: 'Booking Request Sent',
        message: `Your request for ${worker.profession} service with ${worker.username} has been sent and is pending approval.`,
        createdAt: new Date().toISOString(),
      };
      notifications.push(customerNotification);

      localStorage.setItem('notifications', JSON.stringify(notifications));

      alert('Request sent successfully! The worker will review your request.');
      navigate('/customer/my-bookings');
    } catch (error) {
      console.error('Error sending request:', error);
      setError('Failed to send request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };


  if (!worker) {
    return (
      <Layout>
        <div className="book-service-page">
          <p>Worker not found</p>
        </div>
      </Layout>
    );
  }

  // Helper to format date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Step navigation handlers
  const handleNextStep = () => {
    setError('');

    // Validation for Step 1
    if (currentStep === 1) {
      if (!selectedPlan) {
        setError('Please select a service plan to continue');
        return;
      }
      // If Same Day, set default date/time
      if (selectedPlan === 'same-day') {
        const today = new Date();
        setFormData(prev => ({
          ...prev,
          serviceDate: today.toISOString().split('T')[0],
          serviceTime: '18:00' // Default or dynamic
        }));
      }
    }

    // Validation for Step 2
    if (currentStep === 2) {
      if (!formData.fullName.trim() || !formData.phone.trim() || !formData.address.trim() || !formData.description.trim()) {
        setError('Please fill in all required fields.');
        return;
      }
      if (!formData.workerCount || formData.workerCount < 1) {
        setError('Please enter a valid worker count');
        return;
      }
    }

    setCurrentStep(prev => Math.min(prev + 1, 4));
  };

  const handlePrevStep = () => {
    setError('');
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handlePlanSelect = (plan) => {
    setSelectedPlan(plan);
    setError('');
  };

  if (!worker) {
    return (
      <Layout>
        <div className="book-service-page">
          <p>Worker not found</p>
        </div>
      </Layout>
    );
  }

  const serviceInfo = getServiceInfo(worker.profession);
  const totalPrice = selectedPlan === 'same-day'
    ? (worker.same_day_price || 359)
    : (worker.pre_day_price || 309);

  return (
    <Layout>
      <div className="page-background" />
      <div className="book-service-page">
        {currentStep === 3 ? (
          <h1>Checkout</h1>
        ) : (
          <h1>Book {serviceInfo.title}</h1>
        )}

        {/* Service Description - Hide on Checkout */}
        {currentStep < 3 && (
          <div className="service-description-card">
            <p>{serviceInfo.description}</p>
          </div>
        )}

        {/* Step Indicator - Hide on Checkout/Confirmation if desired, but reference keeps it usually. 
            User ref image 2 doesn't show it, but let's check. 
            Ref Image 2 shows 'Checkout' header and no step indicator visible in the crop.
            But consistent UI usually keeps it. I'll hide it for Step 3 to match the clean "Checkout" header look if implied, 
            but typical flows keep it. Let's keep it to show progress unless user asked to remove.
            Ref Image 2 definitely doesn't show it. Let's hide it for Step 3 only if requested, but for now I'll keep it as it provides context.
            Actually, looking at Ref Image 2, it's a completely different layout style. 
            I will hide the step indicator for Step 3 to match the "clean" reference image exactly.
        */}
        {currentStep < 3 && (
          <div className="booking-steps-indicator">
            <div className={`step-item ${currentStep >= 1 ? 'active' : ''} ${currentStep > 1 ? 'completed' : ''}`}>
              <div className="step-circle">
                {currentStep > 1 ? <i className="fas fa-check"></i> : '1'}
              </div>
              <div className="step-label">Select Plan</div>
            </div>
            <div className="step-line"></div>
            <div className={`step-item ${currentStep >= 2 ? 'active' : ''} ${currentStep > 2 ? 'completed' : ''}`}>
              <div className="step-circle">
                {currentStep > 2 ? <i className="fas fa-check"></i> : '2'}
              </div>
              <div className="step-label">Booking Details</div>
            </div>
            <div className="step-line"></div>
            <div className={`step-item ${currentStep >= 3 ? 'active' : ''} ${currentStep > 3 ? 'completed' : ''}`}>
              <div className="step-circle">
                {currentStep > 3 ? <i className="fas fa-check"></i> : '3'}
              </div>
              <div className="step-label">Payment</div>
            </div>
            <div className="step-line"></div>
            <div className={`step-item ${currentStep >= 4 ? 'active' : ''}`}>
              <div className="step-circle">4</div>
              <div className="step-label">Confirmation</div>
            </div>
          </div>
        )}

        {error && (
          <div className="error-message" style={{ marginBottom: '1rem', padding: '1rem', background: '#fee', color: '#e74c3c', borderRadius: '8px' }}>
            {error}
          </div>
        )}

        {/* Step 1: Choose Service Plan */}
        {currentStep === 1 && (
          <div className="booking-step-content">
            <h2>Choose a Service Plan</h2>

            <div className="service-plans">
              {/* Same Day Service */}
              <div
                className={`service-plan-card ${selectedPlan === 'same-day' ? 'selected' : ''}`}
                onClick={() => handlePlanSelect('same-day')}
              >
                <div className="plan-header">
                  <div className="plan-icon">
                    <i className="fas fa-bolt"></i>
                  </div>
                  <div className="plan-title-section">
                    <h3>Same Day Service</h3>
                    <span className="premium-badge">Premium</span>
                  </div>
                  <div className="plan-price">
                    <span className="price-amount">₹{worker.same_day_price || 359}</span>
                    <span className="price-unit">per worker</span>
                  </div>
                </div>
                <p className="plan-description">Same day service with priority scheduling</p>
                <ul className="plan-features">
                  <li><i className="fas fa-check"></i> Service today within hours</li>
                  <li><i className="fas fa-check"></i> Priority worker assignment</li>
                  <li><i className="fas fa-check"></i> No scheduling needed</li>
                </ul>
              </div>

              {/* Pre-book Service */}
              <div
                className={`service-plan-card ${selectedPlan === 'pre-book' ? 'selected' : ''}`}
                onClick={() => handlePlanSelect('pre-book')}
              >
                <div className="plan-header">
                  <div className="plan-icon">
                    <i className="fas fa-calendar-check"></i>
                  </div>
                  <div className="plan-title-section">
                    <h3>Pre-book Service</h3>
                  </div>
                  <div className="plan-price">
                    <span className="price-amount">₹{worker.pre_day_price || 309}</span>
                    <span className="price-unit">per worker</span>
                  </div>
                </div>
                <p className="plan-description">Schedule service at your preferred date & time</p>
                <ul className="plan-features">
                  <li><i className="fas fa-check"></i> Choose your date and time</li>
                  <li><i className="fas fa-check"></i> Advanced booking discount</li>
                  <li><i className="fas fa-check"></i> Same quality service at lower price</li>
                </ul>
              </div>
            </div>

            <div className="step-navigation">
              <button
                type="button"
                className="btn-continue"
                onClick={handleNextStep}
              >
                Continue <i className="fas fa-arrow-right"></i>
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Booking Details */}
        {currentStep === 2 && (
          <div className="booking-step-content">
            <h2>Booking Details</h2>

            {/* Selected Service Info Card - Simplified for Pre-book */}
            <div className="selected-service-card simple">
              <h3>{selectedPlan === 'same-day' ? 'Same Day Service' : 'Pre-booked Service'}</h3>
              <p className="service-info-text">
                {selectedPlan === 'same-day'
                  ? 'Your service will be scheduled for today. Our team will arrive within a few hours.'
                  : 'Service will be provided on your selected date and time.'}
              </p>
            </div>

            {/* Changed from form to div - handling submit via button onClick */}
            <div className="booking-details-form">

              {/* Date and Time Row - ONLY for Pre-book */}
              {selectedPlan === 'pre-book' && (
                <div className="form-row">
                  <div className="form-group half-width">
                    <label>Date</label>
                    <div className="input-wrapper">
                      <input
                        type="date"
                        name="serviceDate"
                        value={formData.serviceDate}
                        onChange={handleChange}
                        required
                        className="date-input"
                      />
                    </div>
                  </div>
                  <div className="form-group half-width">
                    <label>Time</label>
                    <div className="input-wrapper">
                      <input
                        type="time"
                        name="serviceTime"
                        value={formData.serviceTime}
                        onChange={handleChange}
                        required
                        className="time-input"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Full Name Field */}
              <div className="form-group">
                <label>Full Name</label>
                <div className="input-wrapper">
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                    placeholder="Enter your full name"
                    className="name-input"
                  />
                </div>
              </div>

              {/* Contact Number Field */}
              <div className="form-group">
                <label>Contact Number</label>
                <div className="input-wrapper">
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    placeholder="Enter your contact number"
                    className="phone-input"
                  />
                </div>
              </div>

              {/* Address Field */}
              <div className="form-group">
                <label>Address</label>
                <div className="input-wrapper">
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                    rows="4"
                    placeholder="Enter your full address"
                    className="address-input"
                  />
                </div>
              </div>

              {/* Regular Workers Field */}
              <div className="form-group">
                <label>Regular Workers</label>
                <div className="worker-count-input">
                  <i className="fas fa-user input-icon"></i>
                  <input
                    type="number"
                    name="workerCount"
                    value={formData.workerCount || 1}
                    readOnly
                    className="worker-count-readonly"
                  />
                  <span className="worker-label">worker</span>
                </div>
                <p className="helper-text">For {worker.profession} services, only one professional is required</p>
              </div>

              {/* Required Services Field */}
              <div className="form-group">
                <label>Required Services</label>
                <div className="input-wrapper">
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                    rows="4"
                    placeholder="List the specific services you require"
                    className="notes-input"
                  />
                </div>
              </div>

              {/* Total Price */}
              <div className="total-price">
                <span>Total:</span>
                <span className="price">₹{totalPrice}</span>
              </div>

              {/* Action Buttons */}
              <div className="form-actions-step2">
                <button
                  type="button"
                  className="btn-request"
                  onClick={handleRequest}
                  disabled={isSubmitting}
                  style={{ width: '100%' }}
                >
                  {isSubmitting ? 'Sending...' : 'Request'}
                </button>
              </div>
            </div>
          </div>
        )}


        {/* Step 3: Checkout (New Implementation) */}
        {
          currentStep === 3 && (
            <div className="checkout-container">
              <div className="checkout-main">
                {/* Customer Information */}
                <div className="checkout-section">
                  <h3>Customer Information</h3>
                  <div className="info-row">
                    <i className="far fa-user"></i>
                    <span>{formData.fullName || user.username || 'User'}</span>
                  </div>
                  <div className="info-row">
                    <i className="far fa-envelope"></i>
                    <span>{user.email || 'email@example.com'}</span>
                  </div>
                  <div className="info-row">
                    <i className="fas fa-phone-alt"></i>
                    <span>{formData.phone || user.phone || 'Not provided'}</span>
                  </div>
                </div>

                {/* Appointment Details */}
                <div className="checkout-section">
                  <h3>Appointment Details</h3>
                  <div className="info-group">
                    <div className="info-label">
                      <i className="far fa-calendar"></i> Date
                    </div>
                    <div className="info-value">{formatDate(formData.serviceDate)}</div>
                  </div>
                  <div className="info-group">
                    <div className="info-label">
                      <i className="far fa-clock"></i> Time
                    </div>
                    <div className="info-value">{formData.serviceTime}</div>
                  </div>
                  <div className="info-group">
                    <div className="info-label">
                      <i className="fas fa-map-marker-alt"></i> Location
                    </div>
                    <div className="info-value">{formData.address}</div>
                  </div>
                  {formData.description && (
                    <div className="info-group">
                      <div className="info-label">Required Services</div>
                      <div className="info-value-text">{formData.description}</div>
                    </div>
                  )}
                </div>

                {/* Payment Method */}
                <div className="checkout-section">
                  <h3>Payment Method</h3>
                  <div className="payment-method-card selected">
                    <div className="method-info">
                      <i className="far fa-credit-card"></i>
                      <div>
                        <strong>Razorpay Secure Checkout</strong>
                        <p>Pay securely via Credit/Debit Card, UPI, Net Banking, or Wallets</p>
                      </div>
                    </div>
                    <div className="method-check">
                      <i className="fas fa-check-circle"></i>
                    </div>
                  </div>

                  <p className="payment-disclaimer">
                    By proceeding with the payment, you agree to our Terms & Conditions and Privacy Policy.
                  </p>

                  <button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="btn-pay-now"
                  >
                    {isSubmitting ? 'Processing...' : 'Pay Now'}
                  </button>
                </div>
              </div>

              {/* Order Summary Sidebar */}
              <div className="checkout-sidebar">
                <div className="order-summary-card">
                  <h3><i className="fas fa-shopping-bag"></i> Order Summary</h3>

                  <div className="summary-service-item">
                    <h4>{serviceInfo.title}</h4>
                    <p>{selectedPlan === 'same-day' ? 'Same Day Service' : 'Pre-book Service'}</p>
                    <p>{formData.workerCount} Worker(s)</p>
                    <span className="item-price">₹{totalPrice}</span>
                  </div>

                  <div className="summary-divider"></div>

                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span>₹{totalPrice}</span>
                  </div>
                  <div className="summary-row">
                    <span>GST (Included)</span>
                    <span>₹{Math.round(totalPrice * 0.18)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Service Fee</span>
                    <span>₹0.00</span>
                  </div>

                  <div className="summary-divider"></div>

                  <div className="summary-row total">
                    <span>Total</span>
                    <span>₹{totalPrice}</span>
                  </div>
                  <p className="tax-inclusive-text">Including all taxes & fees</p>
                </div>
              </div>
            </div>
          )
        }

        {/* Step 4: Confirmation (Placeholder) */}
        {currentStep === 4 && (
          <div className="booking-step-content">
            <h2>Confirmation</h2>
            <p>Booking confirmation will be displayed here.</p>
            <div className="form-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => navigate('/customer/home')}
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default BookService;

