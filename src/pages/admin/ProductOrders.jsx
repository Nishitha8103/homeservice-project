import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import './Admin.css';

const ProductOrders = () => {
    const [orders, setOrders] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = () => {
        const storedOrders = JSON.parse(localStorage.getItem('orders') || '[]');
        const storedReviews = JSON.parse(localStorage.getItem('reviews') || '[]');

        // Sort by date descending
        const sortedOrders = storedOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setOrders(sortedOrders);
        setReviews(storedReviews);
        setLoading(false);
    };

    const createNotification = (customerId, type, orderId, orderTotal) => {
        const allNotifications = JSON.parse(localStorage.getItem('notifications') || '[]');

        const notification = {
            id: Date.now().toString(),
            userId: customerId,
            type: type,
            title: type === 'order_approved' ? 'Order Approved ✅' : 'Order Deleted ❌',
            message: type === 'order_approved'
                ? `Your order #${orderId.slice(-6)} (Rs. ${orderTotal.toFixed(2)}) has been approved and will be shipped soon!`
                : `Your order #${orderId.slice(-6)} has been deleted by admin. Please contact support for more information.`,
            orderId: orderId,
            read: false,
            createdAt: new Date().toISOString()
        };

        allNotifications.push(notification);
        localStorage.setItem('notifications', JSON.stringify(allNotifications));
    };

    const handleApprove = (order) => {
        // Update order status
        const storedOrders = JSON.parse(localStorage.getItem('orders') || '[]');
        const updatedOrders = storedOrders.map(o =>
            o.id === order.id ? { ...o, status: 'Approved' } : o
        );
        localStorage.setItem('orders', JSON.stringify(updatedOrders));

        // Create notification for customer
        createNotification(order.customerId, 'order_approved', order.id, order.total);

        // Reload orders
        loadOrders();
        alert('Order approved successfully! Customer has been notified.');
    };

    const handleDeliverOrder = (order) => {
        const storedOrders = JSON.parse(localStorage.getItem('orders') || '[]');
        const updatedOrders = storedOrders.map(o =>
            o.id === order.id ? { ...o, shipping_status: 'Delivered' } : o
        );
        localStorage.setItem('orders', JSON.stringify(updatedOrders));

        // Create notification for customer
        const allNotifications = JSON.parse(localStorage.getItem('notifications') || '[]');
        allNotifications.push({
            id: Date.now().toString(),
            userId: order.customerId,
            type: 'order_delivered',
            title: 'Order Delivered 📦',
            message: `Your order #${order.id.slice(-6)} has been delivered! We hope you enjoy your purchase.`,
            orderId: order.id,
            read: false,
            createdAt: new Date().toISOString()
        });
        localStorage.setItem('notifications', JSON.stringify(allNotifications));

        loadOrders();
        alert('Order marked as delivered!');
    };

    const handleCancelOrder = (order) => {
        if (!confirm(`Are you sure you want to mark order #${order.id.slice(-6)} as cancelled?`)) {
            return;
        }

        const storedOrders = JSON.parse(localStorage.getItem('orders') || '[]');
        const updatedOrders = storedOrders.map(o =>
            o.id === order.id ? { ...o, status: 'cancelled', shipping_status: 'Cancelled' } : o
        );
        localStorage.setItem('orders', JSON.stringify(updatedOrders));

        // Create notification for customer
        const allNotifications = JSON.parse(localStorage.getItem('notifications') || '[]');
        allNotifications.push({
            id: Date.now().toString(),
            userId: order.customerId,
            type: 'order_cancelled',
            title: 'Order Cancelled 🚫',
            message: `Your order #${order.id.slice(-6)} has been cancelled for no response`,
            orderId: order.id,
            read: false,
            createdAt: new Date().toISOString()
        });
        localStorage.setItem('notifications', JSON.stringify(allNotifications));

        loadOrders();
        alert('Order marked as cancelled!');
    };

    const handleDelete = (order) => {
        if (!confirm(`Are you sure you want to delete order #${order.id.slice(-6)}? This action cannot be undone.`)) {
            return;
        }

        // Remove order
        const storedOrders = JSON.parse(localStorage.getItem('orders') || '[]');
        const updatedOrders = storedOrders.filter(o => o.id !== order.id);
        localStorage.setItem('orders', JSON.stringify(updatedOrders));

        // Create notification for customer
        createNotification(order.customerId, 'order_deleted', order.id, order.total);

        // Reload orders
        loadOrders();
        alert('Order deleted successfully! Customer has been notified.');
    };

    return (
        <Layout>
            <div className="service-product-management-page">
                <header className="dashboard-hero">
                    <h1>Product Purchase Details</h1>
                    <p className="hero-welcome">View and manage all customer product orders.</p>
                </header>

                <div className="users-table">
                    {loading ? (
                        <p>Loading orders...</p>
                    ) : orders.length === 0 ? (
                        <p className="no-applications">No product orders found.</p>
                    ) : (
                        <table style={{ minWidth: '1400px' }}>
                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Product Name</th>
                                    <th>Amount</th>
                                    <th>Payment Method</th>
                                    <th>Customer Name</th>
                                    <th>Shipping Address</th>
                                    <th>Phone Number</th>
                                    <th>Delivery Date</th>
                                    <th>Order Status</th>
                                    <th>Actions</th>
                                    <th>Shipping Status</th>
                                    <th>Customer Review</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((order) => {
                                    const deliveryDate = () => {
                                        try {
                                            const date = new Date(order.createdAt || order.created_at);
                                            if (isNaN(date.getTime())) return 'N/A';
                                            date.setDate(date.getDate() + 5);
                                            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                                        } catch (e) {
                                            return 'N/A';
                                        }
                                    };

                                    const orderReviews = reviews.filter(r =>
                                        r.userId === order.customerId &&
                                        order.items.some(item => String(item.id) === String(r.productId))
                                    );

                                    return (
                                        <tr key={order.id}>
                                            <td>#{order.id.slice(-6)}</td>
                                            <td>
                                                <div style={{ maxWidth: '200px', fontSize: '0.9rem' }}>
                                                    {order.items.map((item, idx) => (
                                                        <div key={idx} className="order-item-detail">
                                                            {item.name} {item.quantity > 1 ? `(x${item.quantity})` : ''}
                                                        </div>
                                                    ))}
                                                </div>
                                            </td>
                                            <td>
                                                <strong style={{ color: 'var(--primary)' }}>
                                                    Rs. {order.total.toFixed(2)}
                                                </strong>
                                            </td>
                                            <td>
                                                <span style={{ textTransform: 'uppercase', fontSize: '0.85rem', fontWeight: '600' }}>
                                                    {order.payment_method || order.paymentMethod || (order.paymentDetails?.razorpay_payment_id ? 'Razorpay' : 'COD')}
                                                </span>
                                            </td>
                                            <td>
                                                <strong>{order.shipping_info?.name || order.shipping_info?.fullName || order.shippingInfo?.fullName || order.customerName || order.customer_name || 'Customer'}</strong>
                                            </td>
                                            <td>
                                                <div className="address-snippet">
                                                    <strong>{order.shipping_info?.name || order.shipping_info?.fullName || order.shippingInfo?.fullName || 'N/A'}</strong>
                                                    <p>{[order.shipping_info?.houseNo || order.shippingInfo?.houseNo, order.shipping_info?.roadArea || order.shippingInfo?.roadArea, order.shipping_info?.address || order.shippingInfo?.address].filter(Boolean).join(', ')}, {order.shipping_info?.city || order.shippingInfo?.city || ''}</p>
                                                    <p>{order.shipping_info?.state || order.shippingInfo?.state || ''} - {order.shipping_info?.pincode || order.shippingInfo?.pincode || ''}</p>
                                                </div>
                                            </td>
                                            <td>{order.shipping_info?.phone || order.shippingInfo?.phone || 'N/A'}</td>
                                            <td>{deliveryDate()}</td>
                                            <td>
                                                <span className={`status-badge ${order.status === 'cancelled' ? 'status-rejected' : 'status-approved'}`}>
                                                    {order.status === 'cancelled' ? 'cancelled' : 'confirmed'}
                                                </span>
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                                    <button
                                                        onClick={() => handleApprove(order)}
                                                        disabled={order.status === 'Approved' || order.status === 'cancelled'}
                                                        className="btn-approve"
                                                        style={{
                                                            padding: '0.4rem 0.8rem',
                                                            fontSize: '0.85rem',
                                                            backgroundColor: (order.status === 'Approved' || order.status === 'cancelled') ? '#ccc' : '#28a745',
                                                            color: 'white',
                                                            border: 'none',
                                                            borderRadius: '4px',
                                                            cursor: (order.status === 'Approved' || order.status === 'cancelled') ? 'not-allowed' : 'pointer',
                                                            opacity: (order.status === 'Approved' || order.status === 'cancelled') ? 0.6 : 1
                                                        }}
                                                        title={order.status === 'Approved' ? 'Already approved' : 'Approve order'}
                                                    >
                                                        ✓ Approve
                                                    </button>
                                                </div>
                                            </td>
                                            <td style={{ minWidth: '180px' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', alignItems: 'center' }}>
                                                    {order.shipping_status && (
                                                        <span className={`status-badge ${order.shipping_status === 'Delivered' ? 'status-approved' : 'status-rejected'}`}>
                                                            {order.shipping_status}
                                                        </span>
                                                    )}
                                                    <div style={{ display: 'flex', gap: '0.3rem' }}>
                                                        <button
                                                            onClick={() => handleDeliverOrder(order)}
                                                            disabled={order.shipping_status === 'Delivered' || order.status === 'cancelled'}
                                                            style={{
                                                                padding: '0.3rem 0.6rem',
                                                                fontSize: '0.75rem',
                                                                backgroundColor: (order.shipping_status === 'Delivered' || order.status === 'cancelled') ? '#333' : '#10b981',
                                                                color: 'white',
                                                                border: 'none',
                                                                borderRadius: '4px',
                                                                cursor: (order.shipping_status === 'Delivered' || order.status === 'cancelled') ? 'not-allowed' : 'pointer',
                                                                opacity: (order.shipping_status === 'Delivered' || order.status === 'cancelled') ? 0.5 : 1
                                                            }}
                                                        >
                                                            Delivered
                                                        </button>
                                                        <button
                                                            onClick={() => handleCancelOrder(order)}
                                                            disabled={order.shipping_status === 'Delivered' || order.status === 'cancelled'}
                                                            style={{
                                                                padding: '0.3rem 0.6rem',
                                                                fontSize: '0.75rem',
                                                                backgroundColor: (order.shipping_status === 'Delivered' || order.status === 'cancelled') ? '#333' : '#ef4444',
                                                                color: 'white',
                                                                border: 'none',
                                                                borderRadius: '4px',
                                                                cursor: (order.shipping_status === 'Delivered' || order.status === 'cancelled') ? 'not-allowed' : 'pointer',
                                                                opacity: (order.shipping_status === 'Delivered' || order.status === 'cancelled') ? 0.5 : 1
                                                            }}
                                                        >
                                                            Cancelled
                                                        </button>
                                                    </div>
                                                </div>
                                            </td>
                                            <td style={{ minWidth: '200px' }}>
                                                {orderReviews.length > 0 ? (
                                                    <div className="order-reviews-display">
                                                        {orderReviews.map((rev, ridx) => (
                                                            <div key={ridx} className="mini-review" style={{
                                                                marginBottom: ridx < orderReviews.length - 1 ? '0.5rem' : 0,
                                                                borderBottom: ridx < orderReviews.length - 1 ? '1px solid rgba(255,255,255,0.1)' : 'none',
                                                                paddingBottom: '0.3rem'
                                                            }}>
                                                                <div style={{ color: '#ffc107', fontSize: '0.85rem' }}>
                                                                    {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                                                                </div>
                                                                <p style={{ margin: '2px 0 0 0', fontSize: '0.8rem', color: '#e0e0e0', fontStyle: 'italic' }}>
                                                                    "{rev.comment}"
                                                                </p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <span style={{ color: '#666', fontStyle: 'italic', fontSize: '0.8rem' }}>No review yet</span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default ProductOrders;