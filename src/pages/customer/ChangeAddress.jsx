import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { supabase } from '../../supabase';
import { useAuth } from '../../contexts/AuthContext';
import './Customer.css';

const ChangeAddress = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    // State
    const [addresses, setAddresses] = useState([]);
    const [currentShippingInfo, setCurrentShippingInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState('');

    // Edit Form State
    const [editingAddressId, setEditingAddressId] = useState(null);
    const [editForm, setEditForm] = useState({
        name: '', phone: '', pincode: '', locality: '', addressLine: '',
        city: '', state: '', landmark: '', altPhone: '', type: 'HOME'
    });

    useEffect(() => {
        if (user) {
            loadData();
        }
    }, [user, orderId]);

    const loadData = async () => {
        try {
            setLoading(true);

            // 1. Load saved addresses from LocalStorage
            const savedAddresses = JSON.parse(localStorage.getItem(`addresses_${user?.id}`) || '[]');
            setAddresses(savedAddresses);

            // 2. Load current order info to match address
            if (orderId) {
                const { data, error } = await supabase
                    .from('orders')
                    .select('shipping_info')
                    .eq('id', orderId)
                    .single();

                if (error) {
                    console.error('Error fetching order:', error);
                    // Fallback check
                    const localOrders = JSON.parse(localStorage.getItem('orders') || '[]');
                    const localOrder = localOrders.find(o => String(o.id) === String(orderId));
                    if (localOrder) {
                        setCurrentShippingInfo(localOrder.shipping_info);
                    }
                } else if (data) {
                    setCurrentShippingInfo(data.shipping_info);
                }
            }
        } catch (err) {
            console.error(err);
            setErrorMsg('Failed to load data.');
        } finally {
            setLoading(false);
        }
    };

    // Equality check for objects to determine "Currently Selected"
    const isSelected = (addr) => {
        if (!currentShippingInfo) return false;
        // Simple comparison based on unique fields combo
        return (
            addr.pincode === currentShippingInfo.pincode &&
            addr.addressLine === currentShippingInfo.addressLine &&
            addr.phone === currentShippingInfo.phone
        );
    };

    const handleDeliverHere = async (address) => {
        if (!window.confirm('Change delivery address for this order?')) return;

        try {
            // Update Supabase
            const { error } = await supabase
                .from('orders')
                .update({ shipping_info: address })
                .eq('id', orderId);

            if (error) throw error;

            // Update LocalStorage Order if exists
            const localOrders = JSON.parse(localStorage.getItem('orders') || '[]');
            const updatedOrders = localOrders.map(o =>
                String(o.id) === String(orderId) ? { ...o, shipping_info: address } : o
            );
            localStorage.setItem('orders', JSON.stringify(updatedOrders));

            alert('Delivery address updated successfully!');
            navigate(-1); // Go back to Order Details
        } catch (err) {
            console.error('Error updating address:', err);
            alert('Failed to update delivery address.');
        }
    };

    const startEditing = (addr) => {
        setEditingAddressId(addr.id);
        setEditForm({ ...addr });
    };

    const cancelEditing = () => {
        setEditingAddressId(null);
        setEditForm({});
    };

    const handleEditChange = (e) => {
        setEditForm({ ...editForm, [e.target.name]: e.target.value });
    };

    const saveEditedAddress = (e) => {
        e.preventDefault();
        const updatedAddresses = addresses.map(addr =>
            addr.id === editingAddressId ? { ...editForm, id: editingAddressId } : addr
        );

        setAddresses(updatedAddresses);
        localStorage.setItem(`addresses_${user?.id}`, JSON.stringify(updatedAddresses));

        // If the edited address was the selected one, update the current order too? 
        // Typically no, unless the user explicitly clicks "Deliver Here" again.
        // But for better UX, if they are editing the *selected* address to fix a typo, we might want to auto-update.
        // For safety, let's keep it manual selection for now.

        setEditingAddressId(null);
        alert('Address updated in your saved list.');
    };

    if (loading) return <Layout><div className="page-padding">Loading...</div></Layout>;

    return (
        <Layout>
            <div className="page-background" style={{ background: '#f5f5f5' }} /> {/* Grey background like reference */}
            <div className="change-address-page page-padding" style={{ paddingTop: '80px', maxWidth: '800px', margin: '0 auto', position: 'relative', zIndex: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Delivery address</h1>
                </div>

                {errorMsg && <div className="error-msg">{errorMsg}</div>}

                <h3 style={{ fontSize: '1rem', color: '#878787', marginBottom: '15px', fontWeight: '500' }}>Saved Addresses</h3>

                <div className="address-list-container">
                    {addresses.map((addr) => (
                        <div key={addr.id} className="address-card" style={{
                            background: 'white',
                            padding: '20px',
                            marginBottom: '15px',
                            borderRadius: '4px',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                            border: isSelected(addr) ? '1px solid #2874f0' : '1px solid #fff'
                        }}>
                            {/* Header Row: Type + Name + Phone + Edit Btn */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <span style={{
                                        background: '#f0f0f0',
                                        color: '#878787',
                                        fontSize: '11px',
                                        padding: '2px 6px',
                                        borderRadius: '2px',
                                        fontWeight: '600',
                                        textTransform: 'uppercase'
                                    }}>{addr.type}</span>

                                    <span style={{ fontWeight: '600', fontSize: '15px' }}>{addr.name}</span>
                                    <span style={{ fontWeight: '600', fontSize: '15px', marginLeft: '10px' }}>{addr.phone}</span>

                                    {isSelected(addr) && (
                                        <span style={{
                                            background: '#f0f5ff',
                                            color: '#2874f0',
                                            fontSize: '11px',
                                            padding: '4px 8px',
                                            borderRadius: '2px',
                                            fontWeight: '600',
                                            marginLeft: '10px',
                                            textTransform: 'uppercase'
                                        }}>Currently selected</span>
                                    )}
                                </div>

                                <button
                                    onClick={() => startEditing(addr)}
                                    style={{
                                        border: 'none',
                                        background: 'transparent',
                                        color: '#2874f0',
                                        fontWeight: '600',
                                        cursor: 'pointer',
                                        fontSize: '14px',
                                        textTransform: 'uppercase'
                                    }}
                                >
                                    Edit
                                </button>
                            </div>

                            {/* Editing Form or Static Display */}
                            {editingAddressId === addr.id ? (
                                <form onSubmit={saveEditedAddress} style={{ marginTop: '15px', borderTop: '1px solid #f0f0f0', paddingTop: '15px' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                                        <input className="edit-input" name="name" value={editForm.name} onChange={handleEditChange} placeholder="Name" required />
                                        <input className="edit-input" name="phone" value={editForm.phone} onChange={handleEditChange} placeholder="Phone" required />
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                                        <input className="edit-input" name="pincode" value={editForm.pincode} onChange={handleEditChange} placeholder="Pincode" required />
                                        <input className="edit-input" name="locality" value={editForm.locality} onChange={handleEditChange} placeholder="Locality" required />
                                    </div>
                                    <textarea className="edit-input" name="addressLine" value={editForm.addressLine} onChange={handleEditChange} placeholder="Address Area/Street" rows="3" style={{ width: '100%', marginBottom: '10px' }} required />
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                                        <input className="edit-input" name="city" value={editForm.city} onChange={handleEditChange} placeholder="City" required />
                                        <input className="edit-input" name="state" value={editForm.state} onChange={handleEditChange} placeholder="State" required />
                                    </div>

                                    <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                        <button type="submit" style={{ background: '#2874f0', color: 'white', border: 'none', padding: '8px 20px', borderRadius: '2px', cursor: 'pointer', fontWeight: 'bold' }}>SAVE ADDRESS</button>
                                        <button type="button" onClick={cancelEditing} style={{ background: 'transparent', color: '#2874f0', border: 'none', padding: '8px 20px', cursor: 'pointer', fontWeight: 'bold' }}>CANCEL</button>
                                    </div>
                                </form>
                            ) : (
                                <>
                                    <div style={{ color: '#212121', fontSize: '14px', marginBottom: '15px', lineHeight: '1.4' }}>
                                        {addr.addressLine}, {addr.locality}, {addr.city}, {addr.state} - <span style={{ fontWeight: '600' }}>{addr.pincode}</span>
                                    </div>

                                    {!isSelected(addr) && (
                                        <button
                                            onClick={() => handleDeliverHere(addr)}
                                            style={{
                                                background: '#fb641b',
                                                color: 'white',
                                                border: 'none',
                                                padding: '10px 20px',
                                                fontSize: '14px',
                                                fontWeight: '600',
                                                borderRadius: '2px',
                                                cursor: 'pointer',
                                                textTransform: 'uppercase',
                                                boxShadow: '0 1px 2px rgba(0,0,0,0.2)'
                                            }}
                                        >
                                            Deliver Here
                                        </button>
                                    )}
                                </>
                            )}
                        </div>
                    ))}

                    {addresses.length === 0 && (
                        <div style={{ textAlign: 'center', padding: '40px', background: 'white' }}>
                            <p>No addresses found.</p>
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                .edit-input {
                    padding: 8px 10px;
                    border: 1px solid #e0e0e0;
                    border-radius: 2px;
                    font-size: 14px;
                    width: 100%;
                }
                .edit-input:focus {
                    border-color: #2874f0;
                    outline: none;
                }
            `}</style>
        </Layout>
    );
};

export default ChangeAddress;
