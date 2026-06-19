import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { supabase } from '../../supabase';
import './Admin.css';

const ServiceProductManagement = () => {
  const [activeTab, setActiveTab] = useState('services');
  const [services, setServices] = useState([]);
  const [products, setProducts] = useState([]);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [serviceForm, setServiceForm] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(false);

  // ✅ Only change is here
  const [productForm, setProductForm] = useState({
    name: '',
    price: '',
    category: '',
    image: '',
    image_front: '',
    image_side: '',
    image_back: '',
    description: '',
    specifications: '',
    discount_percent: '',
    offer: '',
    stock_status: 'in_stock', // Default to in_stock
  });

  useEffect(() => {
    loadServices();
    loadProducts();
  }, []);

  const loadServices = async () => {
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .order('name', { ascending: true });

      if (error) {
        console.warn('Supabase "services" fetch failed, using localStorage:', error.message);
        loadLocalServices();
        return;
      }

      if (data && data.length > 0) {
        setServices(data);
      } else {
        // Table exists but is empty, try to insert defaults or use local
        const defaultServices = [
          { name: 'Welder', description: 'Professional welding services' },
          { name: 'Painter', description: 'Interior and exterior painting' },
          { name: 'Plumber', description: 'Plumbing and pipe services' },
          { name: 'Electrical', description: 'Electrical installation and repair' },
        ];

        try {
          const { error: insertError } = await supabase
            .from('services')
            .insert(defaultServices);

          if (insertError) throw insertError;
          loadServices(); // Reload if insert worked
        } catch (e) {
          loadLocalServices();
        }
      }
    } catch (error) {
      console.error('Error in loadServices:', error);
      loadLocalServices();
    }
  };

  const loadLocalServices = () => {
    const storedServices = JSON.parse(localStorage.getItem('services') || '[]');
    if (storedServices.length === 0) {
      const defaultServices = [
        { id: '1', name: 'Welder', description: 'Professional welding services' },
        { id: '2', name: 'Painter', description: 'Interior and exterior painting' },
        { id: '3', name: 'Plumber', description: 'Plumbing and pipe services' },
        { id: '4', name: 'Electrical', description: 'Electrical installation and repair' },
      ];
      setServices(defaultServices);
      localStorage.setItem('services', JSON.stringify(defaultServices));
    } else {
      setServices(storedServices);
    }
  };

  const loadProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      let supabaseProducts = [];
      if (!error && data) {
        supabaseProducts = data.map(p => ({
          ...p,
          image: p.image_url || p.image || p.Image_url || '',
          specifications: p.specification || p.specifications || '',
          image_front: p.image_front || p.Image_front || '',
          image_side: p.image_side || p.Image_side || '',
          image_back: p.image_back || p.Image_back || '',
          discount_price: p.discount_price,
          discount_percent: p.discount_price ? Math.round(((p.price - p.discount_price) / p.price) * 100) : '',
          offer: p.offer || '',
        }));
      }

      // Merge with localStorage
      const storedProducts = JSON.parse(localStorage.getItem('products') || '[]');
      const existingIds = new Set(supabaseProducts.map(p => p.id));

      const localOnlyProducts = storedProducts.map(p => ({
        ...p,
        image: p.image_url || p.image || p.Image_url || '',
        specifications: p.specification || p.specifications || '',
        image_front: p.image_front || p.Image_front || '',
        image_side: p.image_side || p.Image_side || '',
        image_back: p.image_back || p.Image_back || '',
        offer: p.offer || '',
      })).filter(p => !existingIds.has(p.id));

      setProducts([...supabaseProducts, ...localOnlyProducts]);
    } catch (error) {
      console.error('Error loading products:', error.message);
      const storedProducts = JSON.parse(localStorage.getItem('products') || '[]');
      setProducts(storedProducts);
    }
  };

  const handleServiceSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingService) {
        const { error } = await supabase
          .from('services')
          .update(serviceForm)
          .eq('id', editingService.id);

        if (error) {
          console.warn('Supabase update failed, using localStorage:', error.message);
          const storedServices = JSON.parse(localStorage.getItem('services') || '[]');
          const updatedServices = storedServices.map(s =>
            s.id === editingService.id ? { ...s, ...serviceForm } : s
          );
          localStorage.setItem('services', JSON.stringify(updatedServices));
          setServices(updatedServices);
          setEditingService(null);
        } else {
          setEditingService(null);
        }
      } else {
        const newService = { ...serviceForm, id: Date.now().toString() };
        const { error } = await supabase
          .from('services')
          .insert([serviceForm]);

        if (error) {
          console.warn('Supabase insert failed, using localStorage:', error.message);
          const storedServices = JSON.parse(localStorage.getItem('services') || '[]');
          const updatedServices = [...storedServices, newService];
          localStorage.setItem('services', JSON.stringify(updatedServices));
          setServices(updatedServices);
        }
      }

      setShowServiceForm(false);
      setServiceForm({ name: '', description: '' });
      loadServices();
    } catch (error) {
      console.error('Error saving service:', error.message);
      alert('Error saving service to database');
    } finally {
      setLoading(false);
    }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const productData = {
        name: productForm.name.trim(),
        price: parseFloat(productForm.price),
        category: productForm.category,
        image_url: productForm.image,
        description: productForm.description,
        specification: productForm.specifications,
        image_front: productForm.image_front,
        image_side: productForm.image_side,
        image_back: productForm.image_back,
        discount_price: (productForm.price && productForm.discount_percent)
          ? Math.round(parseFloat(productForm.price) * (1 - parseFloat(productForm.discount_percent) / 100))
          : null,
        offer: productForm.offer,
        stock_status: productForm.stock_status,
      };

      if (editingProduct) {
        // 1. Try Supabase Update
        const { error: supabaseError } = await supabase
          .from('products')
          .update(productData)
          .eq('id', editingProduct.id);

        if (supabaseError) {
          console.error('Supabase update failed:', supabaseError.message);
          alert('Failed to update product in Supabase: ' + supabaseError.message + '. Updating local fallback.');
          const storedProducts = JSON.parse(localStorage.getItem('products') || '[]');
          const updatedProducts = storedProducts.map(p =>
            p.id === editingProduct.id ? { ...p, ...productData, id: p.id } : p
          );
          localStorage.setItem('products', JSON.stringify(updatedProducts));
        } else {
          alert('Product successfully updated in Supabase!');
        }

        // Check for back-in-stock notifications
        if (productForm.stock_status === 'in_stock') {
          const stockRequests = JSON.parse(localStorage.getItem('stock_requests') || '[]');
          const productRequests = stockRequests.filter(req => req.productId === editingProduct.id);

          if (productRequests.length > 0) {
            const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');

            productRequests.forEach(req => {
              notifications.push({
                id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
                userId: req.userId,
                type: 'stock_update',
                title: 'Product Back in Stock 🔔',
                message: `product ${req.productName} back in stock`,
                read: false,
                createdAt: new Date().toISOString(),
                productId: req.productId
              });
            });

            localStorage.setItem('notifications', JSON.stringify(notifications));

            // Remove processed requests
            const remainingRequests = stockRequests.filter(req => req.productId !== editingProduct.id);
            localStorage.setItem('stock_requests', JSON.stringify(remainingRequests));

            alert(`Sent back-in-stock notifications to ${productRequests.length} customers!`);
          }
        }
        setEditingProduct(null);
      } else {
        // 1. Try Supabase Insert
        const { error: supabaseError } = await supabase
          .from('products')
          .insert([productData]);

        if (supabaseError) {
          console.error('Supabase insert failed:', supabaseError.message);
          alert('Failed to save product to Supabase: ' + supabaseError.message + '. Saving to local fallback.');
          const newProduct = { ...productData, id: Date.now().toString() };
          const storedProducts = JSON.parse(localStorage.getItem('products') || '[]');
          localStorage.setItem('products', JSON.stringify([...storedProducts, newProduct]));
        } else {
          alert('Product successfully saved to Supabase!');
        }

        // Create notification for admin
        const notification = {
          id: Date.now().toString(),
          title: 'Product Approved',
          message: `Product "${productData.name}" has been approved and added to the catalog.`,
          type: 'success',
          timestamp: new Date().toISOString()
        };
        const currentNotifications = JSON.parse(localStorage.getItem('admin_product_notifications') || '[]');
        localStorage.setItem('admin_product_notifications', JSON.stringify([notification, ...currentNotifications]));
      }

      setShowProductForm(false);
      setProductForm({
        name: '', price: '', category: '', image: '', image_front: '', image_side: '',
        image_back: '', description: '', specifications: '', discount_percent: '',
        offer: '', stock_status: 'in_stock',
      });
      loadProducts();
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Error saving product: ' + (error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteService = async (serviceId) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      try {
        const { error } = await supabase
          .from('services')
          .delete()
          .eq('id', serviceId);

        if (error) {
          console.warn('Supabase delete failed, using localStorage:', error.message);
          const storedServices = JSON.parse(localStorage.getItem('services') || '[]');
          const updatedServices = storedServices.filter(s => s.id !== serviceId);
          localStorage.setItem('services', JSON.stringify(updatedServices));
          setServices(updatedServices);
        } else {
          loadServices();
        }
      } catch (error) {
        console.error('Error deleting service:', error.message);
        loadLocalServices();
      }
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        const { error: supabaseError } = await supabase
          .from('products')
          .delete()
          .eq('id', productId);

        // Also delete from localStorage to be sure
        const storedProducts = JSON.parse(localStorage.getItem('products') || '[]');
        const updatedProducts = storedProducts.filter(p => p.id !== productId);
        localStorage.setItem('products', JSON.stringify(updatedProducts));

        if (supabaseError) {
          console.warn('Supabase delete failed, item removed from local storage only:', supabaseError.message);
        }

        loadProducts();
      } catch (error) {
        console.error('Error deleting product:', error.message);
        alert('Error deleting product');
      }
    }
  };

  return (
    <Layout>
      <div className="service-product-management-page">
        <h1>Admin Service & Product Management Screen</h1>

        <div className="tabs">
          <button
            className={activeTab === 'services' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('services')}
          >
            Services
          </button>
          <button
            className={activeTab === 'products' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('products')}
          >
            Products
          </button>
        </div>

        {activeTab === 'services' && (
          <div className="management-section">
            <div className="section-header">
              <h2>Service Categories</h2>
              <button className="btn-primary" onClick={() => setShowServiceForm(true)}>
                Add Service
              </button>
            </div>

            {showServiceForm && (
              <div className="modal-overlay" onClick={() => {
                setShowServiceForm(false);
                setEditingService(null);
                setServiceForm({ name: '', description: '' });
              }}>
                <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                  <h2>{editingService ? 'Edit' : 'Add'} Service</h2>
                  <form onSubmit={handleServiceSubmit}>
                    <div className="form-group">
                      <label>Service Name</label>
                      <input
                        type="text"
                        value={serviceForm.name}
                        onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Description</label>
                      <textarea
                        value={serviceForm.description}
                        onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                        rows="4"
                        required
                      />
                    </div>
                    <div className="modal-actions">
                      <button type="submit" className="btn-primary">Save</button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => {
                          setShowServiceForm(false);
                          setEditingService(null);
                          setServiceForm({ name: '', description: '' });
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            <div className="items-grid">
              {services.map(service => (
                <div key={service.id} className="item-card">
                  <h3>{service.name}</h3>
                  <p>{service.description}</p>
                  <div className="item-actions">
                    <button
                      className="btn-secondary-small"
                      onClick={() => {
                        setEditingService(service);
                        setServiceForm({ name: service.name, description: service.description });
                        setShowServiceForm(true);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      className="btn-danger-small"
                      onClick={() => handleDeleteService(service.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="management-section">
            <div className="section-header">
              <h2>Products</h2>
              <button className="btn-primary" onClick={() => setShowProductForm(true)}>
                Add Product
              </button>
            </div>

            {showProductForm && (
              <div className="modal-overlay" onClick={() => {
                setShowProductForm(false);
                setEditingProduct(null);
                setProductForm({
                  name: '',
                  price: '',
                  category: '',
                  image: '',
                  image_front: '',
                  image_side: '',
                  image_back: '',
                  description: '',
                  specifications: '',
                });
              }}>
                <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                  <h2>{editingProduct ? 'Edit' : 'Add'} Product</h2>
                  <form onSubmit={handleProductSubmit}>
                    <div className="form-group">
                      <label>Product Name</label>
                      <input
                        type="text"
                        value={productForm.name}
                        onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Price (Rs.)</label>
                      <input
                        type="number"
                        value={productForm.price}
                        onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                        required
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div className="form-group">
                      <label>Category</label>
                      <select
                        value={productForm.category}
                        onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                        required
                      >
                        <option value="">Select Category</option>
                        <option value="welds">Welds</option>
                        <option value="electronics">Electronics</option>
                        <option value="plumbing">Plumbing</option>
                        <option value="paints">Paints</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Stock Status</label>
                      <select
                        value={productForm.stock_status}
                        onChange={(e) => setProductForm({ ...productForm, 'stock_status': e.target.value })}
                        required
                      >
                        <option value="in_stock">In Stock</option>
                        <option value="out_of_stock">Out of Stock</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Discount Percentage (%)</label>
                      <input
                        type="number"
                        value={productForm.discount_percent}
                        onChange={(e) => setProductForm({ ...productForm, discount_percent: e.target.value })}
                        min="0"
                        max="100"
                        placeholder="e.g., 20"
                      />
                    </div>
                    <div className="form-group">
                      <label>Offer Details</label>
                      <input
                        type="text"
                        value={productForm.offer}
                        onChange={(e) => setProductForm({ ...productForm, offer: e.target.value })}
                        placeholder="e.g., 10% OFF, Buy 1 Get 1"
                      />
                    </div>
                    <div className="form-group">
                      <label>Main Image URL</label>
                      <div className="image-input-container">
                        <input
                          type="url"
                          value={productForm.image}
                          onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                          placeholder="https://example.com/image.jpg"
                        />
                        {productForm.image && (
                          <div className="image-preview-mini">
                            <img src={productForm.image} alt="Preview" onError={(e) => e.target.src = '/bg/product-bg.jpg'} />
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Front View Image URL</label>
                      <div className="image-input-container">
                        <input
                          type="url"
                          value={productForm.image_front}
                          onChange={(e) => setProductForm({ ...productForm, image_front: e.target.value })}
                          placeholder="https://example.com/front.jpg"
                        />
                        {productForm.image_front && (
                          <div className="image-preview-mini">
                            <img src={productForm.image_front} alt="Front Preview" onError={(e) => e.target.src = '/bg/product-bg.jpg'} />
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Side View Image URL</label>
                      <div className="image-input-container">
                        <input
                          type="url"
                          value={productForm.image_side}
                          onChange={(e) => setProductForm({ ...productForm, image_side: e.target.value })}
                          placeholder="https://example.com/side.jpg"
                        />
                        {productForm.image_side && (
                          <div className="image-preview-mini">
                            <img src={productForm.image_side} alt="Side Preview" onError={(e) => e.target.src = '/bg/product-bg.jpg'} />
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Back View Image URL</label>
                      <div className="image-input-container">
                        <input
                          type="url"
                          value={productForm.image_back}
                          onChange={(e) => setProductForm({ ...productForm, image_back: e.target.value })}
                          placeholder="https://example.com/back.jpg"
                        />
                        {productForm.image_back && (
                          <div className="image-preview-mini">
                            <img src={productForm.image_back} alt="Back Preview" onError={(e) => e.target.src = '/bg/product-bg.jpg'} />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Description</label>
                      <textarea
                        value={productForm.description}
                        onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                        rows="3"
                      />
                    </div>
                    <div className="form-group">
                      <label>Specifications</label>
                      <textarea
                        value={productForm.specifications}
                        onChange={(e) => setProductForm({ ...productForm, specifications: e.target.value })}
                        rows="3"
                        placeholder="Enter product specifications (e.g., Size, Material, Weight, etc.)"
                      />
                    </div>
                    <div className="modal-actions">
                      <button type="submit" className="btn-primary">Save</button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => {
                          setShowProductForm(false);
                          setEditingProduct(null);
                          setProductForm({
                            name: '',
                            price: '',
                            category: '',
                            discount: '',
                            offer: '',
                            image: '',
                            image_front: '',
                            image_side: '',
                            image_back: '',
                            description: '',
                            specifications: '',
                            stock_status: 'in_stock',
                          });
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            <div className="items-grid">
              {products.map(product => (
                <div key={product.id} className="item-card">
                  {product.image && (
                    <img src={product.image} alt={product.name} className="product-image-small" />
                  )}
                  <h3>{product.name}</h3>
                  <p>Rs. {product.price}</p>
                  <p className="product-category">{product.category}</p>
                  <div className="item-actions">
                    <button
                      className="btn-secondary-small"
                      onClick={() => {
                        setEditingProduct(product);
                        setProductForm({
                          name: product.name,
                          price: product.price.toString(),
                          category: product.category || '',

                          image: product.image || '',
                          image_front: product.image_front || '',
                          image_side: product.image_side || '',
                          image_back: product.image_back || '',
                          description: product.description || '',
                          specifications: product.specifications || '',
                          discount_percent: product.discount_percent || '',
                          offer: product.offer || '',
                          stock_status: product.stock_status || 'in_stock',
                        });
                        setShowProductForm(true);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      className="btn-danger-small"
                      onClick={() => handleDeleteProduct(product.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ServiceProductManagement;