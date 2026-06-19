import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import ProfileSidebar from '../../components/ProfileSidebar';
import { useAuth } from '../../contexts/AuthContext';
import './Customer.css';

const ManageAddresses = () => {
    const { user } = useAuth();
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [openMenuId, setOpenMenuId] = useState(null);

    const [addresses, setAddresses] = useState([]);
    const [newAddress, setNewAddress] = useState({
        name: '',
        phone: '',
        pincode: '',
        locality: '',
        addressLine: '',
        city: '',
        state: '',
        landmark: '',
        altPhone: '',
        type: 'HOME'
    });

    useEffect(() => {
        const savedAddresses = JSON.parse(localStorage.getItem(`addresses_${user?.id}`) || '[]');
        setAddresses(savedAddresses);
    }, [user]);

    const handleInputChange = (e) => {
        setNewAddress({ ...newAddress, [e.target.name]: e.target.value });
    };

    const handleSaveAddress = (e) => {
        e.preventDefault();
        let updatedAddresses;

        if (editingId) {
            updatedAddresses = addresses.map(addr =>
                addr.id === editingId ? { ...newAddress, id: editingId } : addr
            );
            alert('Address updated successfully!');
        } else {
            updatedAddresses = [...addresses, { ...newAddress, id: Date.now() }];
            alert('Address added successfully!');
        }

        setAddresses(updatedAddresses);
        localStorage.setItem(`addresses_${user?.id}`, JSON.stringify(updatedAddresses));

        setShowAddForm(false);
        setEditingId(null);
        setNewAddress({
            name: '', phone: '', pincode: '', locality: '', addressLine: '',
            city: '', state: '', landmark: '', altPhone: '', type: 'HOME'
        });
    };

    const handleEditAddress = (addr) => {
        setNewAddress(addr);
        setEditingId(addr.id);
        setShowAddForm(true);
        setOpenMenuId(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDeleteAddress = (id) => {
        if (window.confirm('Are you sure you want to delete this address?')) {
            const updatedAddresses = addresses.filter(addr => addr.id !== id);
            setAddresses(updatedAddresses);
            localStorage.setItem(`addresses_${user?.id}`, JSON.stringify(updatedAddresses));
        }
        setOpenMenuId(null);
    };

    const toggleMenu = (id, e) => {
        e.stopPropagation();
        setOpenMenuId(openMenuId === id ? null : id);
    };

    // Close menu when clicking elsewhere (basic implementation)
    useEffect(() => {
        const handleClickOutside = () => setOpenMenuId(null);
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, []);

    return (
        <Layout>
            <div className="page-background profile-bg" />
            <div className="profile-dashboard">
                <ProfileSidebar firstName={user?.username?.split(' ')[0]} lastName={user?.username?.split(' ')[1]} />

                <div className="profile-content">
                    <div className="manage-addresses-header">Manage Addresses</div>

                    {/* Add New Address Button/Form */}
                    {!showAddForm ? (
                        <div className="add-address-btn-card" onClick={() => {
                            setEditingId(null);
                            setNewAddress({
                                name: '', phone: '', pincode: '', locality: '', addressLine: '',
                                city: '', state: '', landmark: '', altPhone: '', type: 'HOME'
                            });
                            setShowAddForm(true);
                        }}>
                            <span style={{ fontSize: '20px' }}>+</span>
                            ADD A NEW ADDRESS
                        </div>
                    ) : (
                        <div className="address-form-container">
                            <div className="address-form-title">{editingId ? 'Edit Address' : 'Add a New Address'}</div>
                            <form onSubmit={handleSaveAddress}>
                                <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                                    <div className="form-group">
                                        <input type="text" name="name" placeholder="Name" value={newAddress.name} onChange={handleInputChange} required />
                                    </div>
                                    <div className="form-group">
                                        <input type="text" name="phone" placeholder="10-digit mobile number" value={newAddress.phone} onChange={handleInputChange} required />
                                    </div>
                                </div>
                                <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                                    <div className="form-group">
                                        <input type="text" name="pincode" placeholder="Pincode" value={newAddress.pincode} onChange={handleInputChange} required />
                                    </div>
                                    <div className="form-group">
                                        <input type="text" name="locality" placeholder="Locality" value={newAddress.locality} onChange={handleInputChange} required />
                                    </div>
                                </div>
                                <div className="form-group" style={{ marginBottom: '12px' }}>
                                    <textarea
                                        name="addressLine"
                                        placeholder="Address (Area and Street)"
                                        value={newAddress.addressLine}
                                        onChange={handleInputChange}
                                        required
                                        rows="3"
                                        className="form-control"
                                        style={{ width: '100%', padding: '12px', border: '1px solid #e0e0e0', borderRadius: '2px' }}
                                    />
                                </div>
                                <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                                    <div className="form-group">
                                        <input type="text" name="city" placeholder="City/District/Town" value={newAddress.city} onChange={handleInputChange} required />
                                    </div>
                                    <div className="form-group">
                                        <input type="text" name="state" placeholder="State" value={newAddress.state} onChange={handleInputChange} required />
                                    </div>
                                </div>
                                <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                                    <div className="form-group">
                                        <input type="text" name="landmark" placeholder="Landmark (Optional)" value={newAddress.landmark} onChange={handleInputChange} />
                                    </div>
                                    <div className="form-group">
                                        <input type="text" name="altPhone" placeholder="Alternate Phone (Optional)" value={newAddress.altPhone} onChange={handleInputChange} />
                                    </div>
                                </div>

                                <div className="gender-selection">
                                    <span className="gender-label">Address Type</span>
                                    <div className="radio-group">
                                        <label className="radio-option">
                                            <input type="radio" name="type" value="HOME" checked={newAddress.type === 'HOME'} onChange={handleInputChange} />
                                            Home (All day delivery)
                                        </label>
                                        <label className="radio-option">
                                            <input type="radio" name="type" value="WORK" checked={newAddress.type === 'WORK'} onChange={handleInputChange} />
                                            Work (Delivery between 10 AM - 5 PM)
                                        </label>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '15px', marginTop: '20px' }}>
                                    <button type="submit" className="deliver-here-btn" style={{ padding: '12px 40px' }}>{editingId ? 'UPDATE' : 'SAVE'}</button>
                                    <button type="button" onClick={() => { setShowAddForm(false); setEditingId(null); }} style={{ border: 'none', background: 'transparent', color: '#2874f0', fontWeight: '600', cursor: 'pointer' }}>CANCEL</button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Address List */}
                    <div className="address-list-container">
                        {addresses.map((addr) => (
                            <div key={addr.id} className="address-list-item">
                                <span className="address-type-badge">{addr.type}</span>
                                <div className="address-user-info">
                                    <span className="address-user-name">{addr.name}</span>
                                    <span className="address-user-phone">{addr.phone}</span>
                                </div>
                                <div className="address-details-text">
                                    {addr.addressLine}, {addr.locality}, {addr.city}, {addr.state} - <span style={{ fontWeight: '600' }}>{addr.pincode}</span>
                                </div>

                                <div className="address-menu-container">
                                    <span className="three-dots-icon" onClick={(e) => toggleMenu(addr.id, e)}>⋮</span>
                                    {openMenuId === addr.id && (
                                        <div className="address-menu-dropdown">
                                            <div className="address-menu-item" onClick={() => handleEditAddress(addr)}>Edit</div>
                                            <div className="address-menu-item" onClick={() => handleDeleteAddress(addr.id)}>Delete</div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}

                        {addresses.length === 0 && !showAddForm && (
                            <div style={{ textAlign: 'center', padding: '40px', color: '#878787', background: '#fff', border: '1px solid #e0e0e0' }}>
                                No addresses saved yet. Add one to get started!
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default ManageAddresses;
