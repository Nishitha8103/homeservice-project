import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { useCart } from '../../contexts/CartContext';
import { supabase } from '../../supabase';
import './Customer.css';

const ProductList = () => {
  const { category } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);

  const weldingSlideshow = [
    { src: '/bg/weldingtemplate1.png', name: 'Professional MIG-250', desc: 'Heavy Duty Digital Welding Workstation' },
    { src: '/bg/weldingtemplate2.png', name: 'Premium Electrodes', desc: 'Reliable High-Strength Bonding Solution' },
    { src: '/bg/weldingtemplate3.png', name: 'Shielded Leather Gear', desc: 'Maximum Protection for Extreme Heat' },
    { src: '/bg/weldingtemplate4.png', name: 'Auto-Darkening Helmet', desc: 'Advanced Vision Protection for Precision' },
    { src: '/bg/weldingtemplate5.png', name: 'Precision Torch Kit', desc: 'Ergonomic Design for Intricate Welding Tasks' },
  ];

  const plumbingSlideshow = [
    { src: '/bg/plumbingtemplate1.png', name: 'Premium Pipe Systems', desc: 'High-Durability Professional Solutions' },
    { src: '/bg/plumbingtemplate2.png', name: 'Advanced Flow Controls', desc: 'Precision Engineering for Water Systems' },
    { src: '/bg/plumbingtemplate3.png', name: 'Industrial Grade Fittings', desc: 'Reliable Connections for Every Build' },
    { src: '/bg/plumbingtemplate4.png', name: 'Smart Utility Monitoring', desc: 'Next-Generation Water Management' },
  ];

  const electronicsSlideshow = [
    { src: '/bg/electronictemplate1.png', name: 'Elite Digital Multi-Tool', desc: 'High-Precision Circuit Tester for Professionals' },
    { src: '/bg/electronictemplate2.png', name: 'Smart Panel Controller', desc: 'Advanced Automation Hub for Modern Infrastructure' },
    { src: '/bg/electronictemplate3.png', name: 'Industrial Tech Suite', desc: 'Comprehensive Electronic Diagnostic Solutions' },
    { src: '/bg/electronictemplate4.png', name: 'Precision Wiring Kit', desc: 'High-Conductivity Connectors for Secure Power' },
    { src: '/bg/electronictemplate5.png', name: 'Modern Power Distribution', desc: 'Advanced Protection for Critical Electrical Circuits' },
  ];

  const paintingSlideshow = [
    { src: '/bg/paintingtemplate1.png', name: 'Elite Surface Finish', desc: 'Premium Interior & Exterior Coating Solutions' },
    { src: '/bg/paintingtemplate2.png', name: 'Vibrant Color Palette', desc: 'Long-Lasting Pigments for a Fresh New Look' },
    { src: '/bg/paintingtemplate3.png', name: 'Professional Brush Set', desc: 'Ergonomic Tools for a Smooth & Seamless Streak' },
    { src: '/bg/paintingtemplate4.jpeg', name: 'Weather-Shield Tech', desc: 'Durable Protection Against Rain & Sunlight' },
  ];

  const getSlideshowData = () => {
    const cat = category?.toLowerCase();
    if (cat === 'welds' || cat === 'welder') return weldingSlideshow;
    if (cat === 'plumbing') return plumbingSlideshow;
    if (cat === 'electronics' || cat === 'electrical') return electronicsSlideshow;
    if (cat === 'painting' || cat === 'painter' || cat === 'paints' || cat === 'paint') return paintingSlideshow;
    return [];
  };

  const currentSlideshow = getSlideshowData();

  useEffect(() => {
    if (currentSlideshow.length > 0) {
      const interval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % currentSlideshow.length);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [category, currentSlideshow.length]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);

      let allProducts = [];

      // 1. Fetch from Supabase
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('category', category);

        if (data) {
          allProducts = data.map(p => ({
            ...p,
            image: p.image_url || p.image,
            specifications: p.specification || p.specifications,
            image_front: p.image_front || p.Image_front,
            image_side: p.image_side || p.Image_side,
            image_back: p.image_back || p.Image_back,
            discount_price: p.discount_price,
            offer: p.offer,
          }));
        }
        if (error) console.error('Error fetching products from Supabase:', error);
      } catch (err) {
        console.error('Supabase error:', err);
      }

      // 2. Merge with localStorage
      const storedProducts = JSON.parse(localStorage.getItem('products') || '[]');

      // Cleanup: No longer filtering out real products from localStorage
      const filteredStoredProducts = storedProducts;

      const categoryStoredProducts = filteredStoredProducts.filter(
        p => p.category?.toLowerCase() === category?.toLowerCase()
      );

      // Add local products that aren't already fetched (simple deduplication by ID)
      const existingIds = new Set(allProducts.map(p => p.id));
      categoryStoredProducts.forEach(p => {
        if (!existingIds.has(p.id)) {
          allProducts.push(p);
        }
      });

      // Filter out unwanted products (Test items only)
      const finalProducts = allProducts.filter(p =>
        p.name !== 'Test Product 1771342009004' &&
        p.name !== 'RLS Test 1771342176687'
      );

      setProducts(finalProducts);
      setLoading(false);
    };

    fetchProducts();
  }, [category]);

  const handleBuyNow = (product) => {
    navigate(`/customer/shipping/${product.id}`);
  };

  const handleAddToCart = (product) => {
    addToCart({ ...product, category });
  };

  return (
    <Layout>
      <div className="page-background product-bg" />
      <div className="product-list-page">
        <h1>{category?.charAt(0).toUpperCase() + category?.slice(1)} Products</h1>

        {currentSlideshow.length > 0 && (
          <div className="welding-product-slideshow">
            {currentSlideshow.map((image, idx) => (
              <div key={idx} className={`slideshow-slide ${idx === currentSlide ? 'active' : ''}`}>
                <div className="slide-image-container">
                  <img
                    src={image.src}
                    alt={image.name}
                    className="slide-image-content"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="product-grid">
          {loading ? (
            <p className="loading-message">Loading products...</p>
          ) : products.length === 0 ? (
            <p className="no-products">No products available in this category.</p>
          ) : (
            products.map(product => (
              <div key={product.id} className="product-card">
                <div className="product-image" style={{ position: 'relative' }}>
                  <img 
                    src={product.images && product.images[0] ? product.images[0] : product.image} 
                    alt={product.name} 
                    onError={(e) => {
                      if (product.image_front && e.target.src !== product.image_front) {
                        e.target.src = product.image_front;
                      } else if (product.image_side && e.target.src !== product.image_side) {
                        e.target.src = product.image_side;
                      } else if (e.target.src !== '/bg/product-bg.jpg') {
                        e.target.src = '/bg/product-bg.jpg';
                      }
                    }}
                  />
                  {product.discount_price && (
                    <div style={{ position: 'absolute', left: 8, top: 8, background: '#ef4444', color: '#fff', padding: '4px 8px', borderRadius: 8, fontWeight: 700, fontSize: '0.85rem' }}>
                      {Math.round(((product.price - product.discount_price) / product.price) * 100)}% OFF
                    </div>
                  )}
                  {product.offer && (
                    <div style={{ position: 'absolute', right: 8, top: 8, background: 'linear-gradient(90deg,#667eea,#5a67d8)', color: '#fff', padding: '4px 8px', borderRadius: 8, fontWeight: 700, fontSize: '0.85rem' }}>{product.offer}</div>
                  )}
                </div>
                <div className="product-info">
                  <h3>{product.name}</h3>
                  <div className="price-container">
                    {product.discount_price ? (
                      <>
                        <span className="product-price discount">Rs. {product.discount_price}</span>
                        <span className="original-price">Rs. {product.price}</span>
                        <span className="discount-text">
                          {Math.round(((product.price - product.discount_price) / product.price) * 100)}% off
                        </span>
                      </>
                    ) : (
                      <p className="product-price">Rs. {product.price}</p>
                    )}
                  </div>
                </div>
                <div className="product-actions">
                  <button
                    className="btn-secondary"
                    onClick={() => navigate(`/customer/product/${product.id}`)}
                  >
                    View Details
                  </button>

                  <button
                    className="btn-primary"
                    onClick={() => handleBuyNow(product)}
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
};

export default ProductList;
