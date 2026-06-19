import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { supabase } from '../../supabase';
import './Admin.css';

const AdminNotifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('all');

    const fetchAllNotifs = async () => {
        setLoading(true);
        try {
            const { data: users, error: uError } = await supabase
                .from('profiles')
                .select('*')
                .order('created_at', { ascending: false });
            if (uError) console.error('Profiles fetch error:', uError);

            const { data: orders, error: oError } = await supabase
                .from('orders')
                .select('*')
                .order('created_at', { ascending: false });
            if (oError) console.error('Orders fetch error:', oError);

            let notifs = [];
            
            (users || []).forEach(u => {
                const role = (u.role || '').toLowerCase();
                if (role === 'admin') return;

                let type = 'user';
                if (role.includes('customer')) {
                    type = 'customer';
                } else if (role.includes('worker')) {
                    type = 'worker';
                } else {
                    type = role; // Default to the role string itself
                }

                notifs.push({
                    id: 'user_' + u.id,
                    type: type,
                    date: new Date(u.created_at),
                    title: `New ${type.charAt(0).toUpperCase() + type.slice(1)} Registered`,
                    text: role === 'worker' 
                        ? `Name: ${u.full_name || u.username || u.email?.split('@')[0] || 'Unknown'} | Profession: ${u.profession || 'Not specified'}`
                        : `Name: ${u.full_name || u.username || u.email?.split('@')[0] || 'Unknown'}`
                });
            });

            (orders || []).forEach(o => {
                let itemName = 'Products';
                try {
                    const parsedItems = typeof o.items === 'string' ? JSON.parse(o.items) : o.items;
                    if (parsedItems && parsedItems.length > 0) {
                        itemName = parsedItems[0].name + (parsedItems.length > 1 ? ` +${parsedItems.length - 1} more` : '');
                    }
                } catch(e) {}
                
                const cName = o.shipping_info?.name || o.shipping_info?.fullName || o.shippingInfo?.fullName || o.customerName || o.customer_name || 'Customer';
                notifs.push({
                    id: 'order_' + o.id,
                    type: 'order',
                    date: new Date(o.created_at),
                    title: `New Product Order`,
                    text: `Customer Name: ${cName} | Product: ${itemName}`
                });
            });
            
            notifs.sort((a, b) => b.date - a.date);
            setNotifications(notifs);
        } catch(e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAllNotifs();
    }, []);

    const filteredNotifications = notifications.filter(n => {
        if (activeTab === 'all') return true;
        return n.type === activeTab;
    });

    const tabs = [
        { id: 'all', label: 'All' },
        { id: 'customer', label: 'Customers' },
        { id: 'worker', label: 'Workers' },
        { id: 'order', label: 'Orders' }
    ];

    return (
        <Layout>
            <div className="admin-dashboard-page">
                <header className="dashboard-hero">
                    <h1>Administrator Notifications</h1>
                    <p className="hero-welcome">Comprehensive logs of all platform activity, signups, and purchases.</p>
                </header>
                
                <div className="users-table fade-in" style={{ maxWidth: '900px', margin: '0 auto', background: 'var(--bg-card)', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }}>
                    
                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color, #eee)', paddingBottom: '1rem', flexWrap: 'wrap' }}>
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                style={{
                                    padding: '0.6rem 1.2rem',
                                    background: activeTab === tab.id ? 'var(--primary-color, #3b82f6)' : 'transparent',
                                    color: activeTab === tab.id ? '#fff' : 'var(--text)',
                                    border: activeTab === tab.id ? 'none' : '1px solid var(--border-color, #ddd)',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontWeight: '500',
                                    transition: 'all 0.3s ease'
                                }}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {loading ? (
                        <div className="report-loading"><div className="loader"></div></div>
                    ) : filteredNotifications.length === 0 ? (
                        <p style={{ textAlign: 'center', padding: '2rem', color: '#888' }}>No notifications found for this category.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                            {filteredNotifications.map(n => (
                                <div key={n.id} style={{ display: 'flex', gap: '1rem', padding: '1.2rem', background: 'var(--bg-sidebar)', borderRadius: '8px', borderLeft: `6px solid ${n.type === 'customer' || n.type === 'worker' || n.type === 'user' ? '#10b981' : '#3b82f6'}` }}>
                                    <div style={{ fontSize: '1.8rem', marginTop: '0.2rem' }}>
                                        {n.type === 'customer' || n.type === 'worker' || n.type === 'user' ? (n.type === 'worker' ? '👷' : '👤') : '🛍️'}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--text)', fontSize: '1.2rem' }}>{n.title}</h4>
                                        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.95rem' }}>{n.text}</p>
                                    </div>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                                        {n.date.toLocaleString()}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default AdminNotifications;
