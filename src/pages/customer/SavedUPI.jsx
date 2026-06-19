import React from 'react';
import Layout from '../../components/Layout';
import ProfileSidebar from '../../components/ProfileSidebar';
import { useAuth } from '../../contexts/AuthContext';
import './Customer.css';

const SavedUPI = () => {
    const { user } = useAuth();
    const firstName = user?.username?.split(' ')[0] || 'User';
    const lastName = user?.username?.split(' ')[1] || '';

    return (
        <Layout>
            <div className="page-background profile-bg" />
            <div className="profile-dashboard">
                <ProfileSidebar firstName={firstName} lastName={lastName} />

                <div className="profile-content">
                    <div className="manage-addresses-header" style={{ marginBottom: '20px' }}>No VPAs saved to be shown</div>

                    <div className="faq-section">
                        <div className="faq-title">FAQs</div>

                        <div className="faq-item">
                            <div className="faq-question">Why is my UPI being saved on Home Genie?</div>
                            <div className="faq-answer">
                                It's quicker. You can save the hassle of typing in the complete UPI information every time you shop at Home Genie by saving your UPI details. You can make your payment by selecting the saved UPI ID of your choice at checkout. While this is obviously faster, it is also very secure.
                            </div>
                        </div>

                        <div className="faq-item">
                            <div className="faq-question">Is it safe to save my UPI on Home Genie?</div>
                            <div className="faq-answer">
                                Absolutely. Your UPI ID information is 100 percent safe with us. UPI ID details are non PCI compliant and are non confidential data.
                            </div>
                        </div>

                        <div className="faq-item">
                            <div className="faq-question">What all UPI information does Home Genie store?</div>
                            <div className="faq-answer">
                                Home Genie only stores UPI ID and payment provider details. We do not store UPI PIN/MPIN.
                            </div>
                        </div>

                        <div className="faq-item">
                            <div className="faq-question">Can I delete my saved UPI?</div>
                            <div className="faq-answer">
                                Yes, you can delete your UPI ID at any given time.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default SavedUPI;
