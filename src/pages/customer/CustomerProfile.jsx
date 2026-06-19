import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import ProfileSidebar from '../../components/ProfileSidebar';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabase';
import './Customer.css';

const CustomerProfile = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isEditingPers, setIsEditingPers] = useState(false);
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [isEditingPhone, setIsEditingPhone] = useState(false);

  const [profileData, setProfileData] = useState({
    firstName: user?.username?.split(' ')[0] || '',
    lastName: user?.username?.split(' ')[1] || '',
    gender: user?.gender || 'male',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        firstName: user.username?.split(' ')[0] || '',
        lastName: user.username?.split(' ')[1] || '',
        gender: user.gender || 'male',
        email: user.email || '',
        phone: user.phone || '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = (section) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const fullName = `${profileData.firstName} ${profileData.lastName}`.trim();

    const updatedUsers = users.map(u =>
      u.id === user.id ? { ...u, ...profileData, username: fullName } : u
    );
    localStorage.setItem('users', JSON.stringify(updatedUsers));

    const updatedUser = { ...user, ...profileData, username: fullName };
    localStorage.setItem('user', JSON.stringify(updatedUser));

    if (section === 'pers') setIsEditingPers(false);
    if (section === 'email') setIsEditingEmail(false);
    if (section === 'phone') setIsEditingPhone(false);

    alert('Profile updated successfully!');
  };

  const handleDeactivate = () => {
    if (window.confirm('Are you sure you want to deactivate your account? You will be logged out.')) {
      alert('Your account has been deactivated successfully.');
      logout();
      navigate('/login');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('WARNING: Are you sure you want to PERMANENTLY delete your account? This action cannot be undone and all your data will be lost.')) {
      try {
        // 1. Attempts to delete from Supabase profiles table
        if (user && user.id) {
          const { error: profileError } = await supabase
            .from('profiles')
            .delete()
            .eq('id', user.id);

          if (profileError) {
            console.warn('Supabase profile deletion note:', profileError.message);
          }
        }

        // 2. Remove from local users list if using local storage persistence
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const updatedUsers = users.filter(u => u.id !== user.id);
        localStorage.setItem('users', JSON.stringify(updatedUsers));

        // 3. Success and Logout
        alert('Your account has been permanently deleted.');
        logout();
        navigate('/login');
      } catch (error) {
        console.error('Error during account deletion:', error);
        alert('An error occurred while deleting your account.');
      }
    }
  };

  return (
    <Layout>
      <div className="page-background profile-bg" />
      <div className="profile-dashboard">
        <ProfileSidebar firstName={profileData.firstName} lastName={profileData.lastName} />

        <div className="profile-content">
          <div className="profile-content-section">
            <div className="profile-section-title">
              <span className="section-heading-text">Personal Information</span>
              <span className="edit-toggle-btn" onClick={() => isEditingPers ? handleSave('pers') : setIsEditingPers(true)}>
                {isEditingPers ? 'Save' : 'Edit'}
              </span>
            </div>
            <div className="info-display-row">
              <div className="info-input-group">
                <input
                  type="text"
                  name="firstName"
                  value={profileData.firstName}
                  onChange={handleChange}
                  disabled={!isEditingPers}
                  placeholder="First Name"
                />
              </div>
              <div className="info-input-group">
                <input
                  type="text"
                  name="lastName"
                  value={profileData.lastName}
                  onChange={handleChange}
                  disabled={!isEditingPers}
                  placeholder="Last Name"
                />
              </div>
            </div>

            <div className="gender-selection">
              <span className="gender-label">Your Gender</span>
              <div className="radio-group">
                <label className="radio-option">
                  <input
                    type="radio"
                    name="gender"
                    value="male"
                    checked={profileData.gender === 'male'}
                    onChange={handleChange}
                    disabled={!isEditingPers}
                  />
                  Male
                </label>
                <label className="radio-option">
                  <input
                    type="radio"
                    name="gender"
                    value="female"
                    checked={profileData.gender === 'female'}
                    onChange={handleChange}
                    disabled={!isEditingPers}
                  />
                  Female
                </label>
              </div>
            </div>
          </div>

          <div className="profile-content-section">
            <div className="profile-section-title">
              <span className="section-heading-text">Email Address</span>
              <span className="edit-toggle-btn" onClick={() => isEditingEmail ? handleSave('email') : setIsEditingEmail(true)}>
                {isEditingEmail ? 'Save' : 'Edit'}
              </span>
            </div>
            <div className="info-display-row" style={{ maxWidth: '400px' }}>
              <div className="info-input-group">
                <input
                  type="email"
                  name="email"
                  value={profileData.email}
                  onChange={handleChange}
                  disabled={!isEditingEmail}
                />
              </div>
            </div>
          </div>

          <div className="profile-content-section" style={{ marginTop: '32px' }}>
            <div className="profile-section-title">
              <span className="section-heading-text">Mobile Number</span>
              <span className="edit-toggle-btn" onClick={() => isEditingPhone ? handleSave('phone') : setIsEditingPhone(true)}>
                {isEditingPhone ? 'Save' : 'Edit'}
              </span>
            </div>
            <div className="info-display-row" style={{ maxWidth: '400px' }}>
              <div className="info-input-group">
                <input
                  type="tel"
                  name="phone"
                  value={profileData.phone}
                  onChange={handleChange}
                  disabled={!isEditingPhone}
                />
              </div>
            </div>
          </div>

          <div className="faq-section">
            <div className="faq-title">FAQs</div>
            <div className="faq-item">
              <div className="faq-question">What happens when I update my email address (or mobile number)?</div>
              <div className="faq-answer">
                Your login email Id (or mobile number) changes, likewise. You'll receive all your account related communication on your updated email address (or mobile number).
              </div>
            </div>
            <div className="faq-item">
              <div className="faq-question">When will my Home Genie account be updated with the new email address (or mobile number)?</div>
              <div className="faq-answer">
                It happens as soon as you confirm the verification code sent to your email (or mobile) and save the changes.
              </div>
            </div>
            <div className="faq-item">
              <div className="faq-question">What happens to my existing Home Genie account when I update my email address (or mobile number)?</div>
              <div className="faq-answer">
                Updating your email address (or mobile number) doesn't invalidate your account. Your account remains fully functional. You'll continue seeing your order history, saved information and personal details.
              </div>
            </div>
          </div>

          <div className="account-action-links">
            <span className="action-link-blue" onClick={handleDeactivate} style={{ cursor: 'pointer' }}>Deactivate Account</span>
            <span className="action-link-red" onClick={handleDelete} style={{ cursor: 'pointer' }}>Delete Account</span>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CustomerProfile;
