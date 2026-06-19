import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { supabase } from '../../supabase';
import './Customer.css';

const ShippingInformation = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '',
    houseNo: '',
    roadArea: '',
    landmark: '',
    city: '',
    state: '',
    pincode: '',
    phone: '',
    deliveryInstructions: '',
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
        console.error('Error fetching product in shipping:', err);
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

  const handleSubmit = (e) => {
    e.preventDefault();

    // Save shipping info to localStorage for payment page
    localStorage.setItem('shippingInfo', JSON.stringify(formData));

    // Navigate to payment page
    navigate(`/customer/payment-details/${productId}`);
  };

  if (!product) {
    return (
      <Layout>
        <div className="shipping-page">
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
  const deliveryDays = product?.deliveryDays || 5;
  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + deliveryDays);

  return (
    <Layout>
      <div className="page-background product-bg" />
      <div className="shipping-page">
        <div className="shipping-card">
          <h1>Complete Your Order</h1>

          {/* Product Summary Section */}
          <div className="product-summary-section">
            <h2>Product Summary</h2>
            <div className="product-summary-content">
              <div className="product-image-large">
                <img src={product.image} alt={product.name} />
                {product.discount > 0 && (
                  <div className="badge-discount">{product.discount}% OFF</div>
                )}
                {product.offer && (
                  <div className="badge-offer">{product.offer}</div>
                )}
              </div>

              <div className="product-details-summary">
                <h3>{product.name}</h3>
                <p className="product-description">
                  {product.description || 'High-quality product for your home service needs.'}
                </p>

                <div className="price-breakdown">
                  <div className="price-row">
                    <span>Price:</span>
                    <span>Rs. {product.price}</span>
                  </div>
                  <div className="price-row">
                    <span>Delivery by:</span>
                    <span>{deliveryDate.toLocaleDateString()}</span>
                  </div>
                  {(product.discount > 0 || product.discount_price) && (
                    <div className="price-row discount">
                      <span>Discount:</span>
                      <span>-Rs. {(product.price - finalPrice).toFixed(2)}</span>
                    </div>
                  )}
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
            </div>
          </div>

          {/* Shipping Information Form */}
          <form onSubmit={handleSubmit} className="shipping-form">
            <h2>Delivery Address</h2>

            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="form-group">
              <label>House No, Building Name (Required)*</label>
              <input
                type="text"
                name="houseNo"
                value={formData.houseNo}
                onChange={handleChange}
                placeholder="Enter house number and building name"
                required
              />
            </div>

            <div className="form-group">
              <label>Road name, Area, Colony (Required)*</label>
              <input
                type="text"
                name="roadArea"
                value={formData.roadArea}
                onChange={handleChange}
                placeholder="Enter road name, area, colony"
                required
              />
            </div>

            <div className="form-group">
              <label>Add Nearby Famous Shop / Mall / Landmark</label>
              <input
                type="text"
                name="landmark"
                value={formData.landmark}
                onChange={handleChange}
                placeholder="Enter nearby famous shop, mall, or landmark"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>City *</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Enter your city"
                  required
                />
              </div>

              <div className="form-group">
                <label>State *</label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  placeholder="Enter your state"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Pincode *</label>
                <input
                  type="text"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  placeholder="Enter pincode"
                  maxLength="6"
                  required
                />
              </div>

              <div className="form-group">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  maxLength="10"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Delivery Instructions (Optional)</label>
              <textarea
                name="deliveryInstructions"
                value={formData.deliveryInstructions}
                onChange={handleChange}
                placeholder="Any special instructions for delivery (e.g., 'Leave at reception', 'Call before delivery')"
                rows="2"
              />
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigate(-1)}
              >
                Back to Product
              </button>
              <button type="submit" className="btn-primary">
                Proceed to Payment
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default ShippingInformation;
