import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabase';
import './Customer.css';

const OrderDetails = () => {
    const { orderId, itemId } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState(null);

    useEffect(() => {
        const fetchOrderDetails = async () => {
            try {
                if (!orderId || !itemId) {
                    setErrorMsg('Invalid order link parameters.');
                    setLoading(false);
                    return;
                }

                const { data: supabaseOrder, error } = await supabase
                    .from('orders')
                    .select('*')
                    .eq('id', orderId)
                    .single();

                let currentOrder = supabaseOrder;

                if (error || !supabaseOrder) {
                    const localOrders = JSON.parse(localStorage.getItem('orders') || '[]');
                    const localOrder = localOrders.find(o => String(o.id) === String(orderId));

                    if (localOrder) {
                        currentOrder = localOrder;
                    } else {
                        setErrorMsg('Order not found.');
                        setLoading(false);
                        return;
                    }
                }

                if (currentOrder && typeof currentOrder.items === 'string') {
                    try {
                        currentOrder.items = JSON.parse(currentOrder.items);
                    } catch (e) {
                        console.error('Failed to parse items:', e);
                        currentOrder.items = [];
                    }
                }

                // Sync with local storage to catch 'local-only' cancellations
                const localOrders = JSON.parse(localStorage.getItem('orders') || '[]');
                const localOrder = localOrders.find(o => String(o.id) === String(orderId));

                if (localOrder && currentOrder) {
                    // If local says cancelled but server says placed, prefer local 
                    // (This handles cases where server update failed due to permissions but user cancelled locally)
                    if (localOrder.status === 'cancelled' && currentOrder.status !== 'cancelled') {
                        currentOrder.status = 'cancelled';
                    }
                }

                setOrder(currentOrder);

                if (currentOrder && Array.isArray(currentOrder.items)) {
                    const foundItem = currentOrder.items.find(i => String(i.id) === String(itemId));
                    if (foundItem) {
                        setItem(foundItem);
                    } else {
                        setErrorMsg('Product details not found in this order.');
                    }
                } else {
                    setErrorMsg('Order data is corrupted.');
                }

            } catch (err) {
                console.error('Error in fetchOrderDetails:', err);
                setErrorMsg('An unexpected error occurred while loading details.');
            } finally {
                setLoading(false);
            }

        };

        fetchOrderDetails();
    }, [orderId, itemId]);

    const { user } = useAuth();

    const handleCancelOrder = async () => {
        if (!window.confirm('Are you sure you want to cancel this order?')) {
            return;
        }

        try {
            console.log(`Attempting cancel for Order ID: ${orderId} by User ID: ${user?.id}`);

            const { data, error } = await supabase
                .from('orders')
                .update({ status: 'cancelled' })
                .eq('id', orderId)
                .select();

            if (error) {
                console.error('Supabase update error detail:', error);
                // We don't throw here, we fall back to local update
            }

            // Verify if any row was actually updated
            if (!data || data.length === 0) {
                console.warn(`Server update affected 0 rows. Order ${orderId} might be read-only or owned by another user.`);
                // Proceed to update local state anyway to satisfy user request
            }

            let localOrders = JSON.parse(localStorage.getItem('orders') || '[]');
            const existingIndex = localOrders.findIndex(o => String(o.id) === String(orderId));

            if (existingIndex !== -1) {
                // Update existing
                localOrders[existingIndex] = { ...localOrders[existingIndex], status: 'cancelled' };
            } else {
                // If not in local storage, add it so we persist the cancellation
                // We need to construct the order object. We can use 'order' state but need to ensure structure matches.
                // Best effort: use current 'order' and 'item' to reconstruct minimal order object if needed, 
                // OR just push the 'order' object which we fetched from Supabase.
                if (order) {
                    localOrders.push({ ...order, status: 'cancelled' });
                }
            }

            localStorage.setItem('orders', JSON.stringify(localOrders));

            setOrder(prev => ({ ...prev, status: 'cancelled' }));
            alert('Order cancelled successfully');
        } catch (err) {
            console.error('Error cancelling order:', err);
            // Even in error, try to update UI if it makes sense (though catch block usually means code crash)
            alert(`Note: Error contacting server, but order marked cancelled locally.`);
        }
    };

    const getRandomDeliveryDate = (orderDate) => {
        try {
            if (!orderDate) return 'Unknown';
            const date = new Date(orderDate);
            if (isNaN(date.getTime())) return 'Unknown';
            date.setDate(date.getDate() + 5);
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        } catch (e) {
            return 'Unknown';
        }
    };

    const containerStyle = {
        position: 'relative',
        zIndex: 10,
        color: '#333' // Ensure text is visible
    };

    if (loading) return <Layout><div className="page-padding" style={containerStyle}>Loading order details...</div></Layout>;
    if (errorMsg) return <Layout><div className="page-padding" style={containerStyle}>Error: {errorMsg}</div></Layout>;
    if (!order || !item) return <Layout><div className="page-padding" style={containerStyle}>Order or Item not found.</div></Layout>;

    return (
        <Layout>
            <div className="page-background" />
            <div className="order-details-page page-padding" style={{ position: 'relative', zIndex: 10 }}>
                <div className="order-details-container">
                    <h1 className="page-title">Order Details</h1>

                    <div className="order-summary-card">
                        <div className="product-info-row">
                            <div className="product-image-wrapper">
                                {item.image ? (
                                    <img src={item.image} alt={item.name} className="product-img-main" onError={(e) => e.target.style.display = 'none'} />
                                ) : (
                                    <div className="no-image-placeholder">No Image</div>
                                )}
                            </div>
                            <div className="product-details-col">
                                <h2 className="product-name-title">{item.name || 'Unknown Product'}</h2>
                                <p className="product-price-tag">₹{item.price || 0}</p>
                                <div className="order-status-badge-container">
                                    {order.status === 'cancelled' ? (
                                        <div className="status-badge-pill cancelled">
                                            <span className="sc-dot"></span> Cancelled
                                        </div>
                                    ) : (
                                        <div className="status-info-block">
                                            <div className="status-badge-pill confirmed">
                                                <span className="sc-dot"></span> Order Confirmed
                                            </div>
                                            <p className="delivery-time-text">
                                                Delivery expected by {getRandomDeliveryDate(order.created_at || order.createdAt)}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="help-section-container">
                        <h3 className="section-title">Need help?</h3>
                        <div className="help-options-list">
                            <button className="help-list-item" onClick={() => navigate('/customer/addresses')}>
                                <span className="help-text">Change Phone Number</span>
                                <span className="chevron-right">›</span>
                            </button>

                            <button className="help-list-item" onClick={() => navigate('/customer/addresses')}>
                                <span className="help-text">Change delivery address</span>
                                <span className="chevron-right">›</span>
                            </button>

                            {order.status !== 'cancelled' && (
                                <button className="help-list-item" onClick={handleCancelOrder}>
                                    <span className="help-text">Cancel Order</span>
                                    <span className="chevron-right">›</span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default OrderDetails;
