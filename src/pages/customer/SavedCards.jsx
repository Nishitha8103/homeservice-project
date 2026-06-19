import React from 'react';
import Layout from '../../components/Layout';
import ProfileSidebar from '../../components/ProfileSidebar';
import { useAuth } from '../../contexts/AuthContext';
import './Customer.css';

const SavedCards = () => {
    const { user } = useAuth();
    const firstName = user?.username?.split(' ')[0] || 'User';
    const lastName = user?.username?.split(' ')[1] || '';

    return (
        <Layout>
            <div className="page-background profile-bg" />
            <div className="profile-dashboard">
                <ProfileSidebar firstName={firstName} lastName={lastName} />

                <div className="profile-content">
                    <div className="manage-addresses-header" style={{ marginBottom: '20px' }}>Manage Saved Cards</div>

                    <div className="faq-section">
                        <div className="faq-title">FAQs</div>

                        <div className="faq-item">
                            <div className="faq-question">Why is my card being tokenised?</div>
                            <div className="faq-answer">
                                As per the new RBI guidelines to make card data more secure, merchants like Home Genie cannot store the card details of users. As an alternative, RBI has authorised card networks and card issuers to offer card tokenisation services, which means the replacement of actual credit and debit card details with an alternate code called "token". The user can either choose to tokenise their card by giving consent for future transactions or choose to continue without tokenisation.
                            </div>
                        </div>

                        <div className="faq-item">
                            <div className="faq-question">What is a token?</div>
                            <div className="faq-answer">
                                A token is generated when a user gives consent to Home Genie to tokenise their card. A token is a unique value for a combination of card, token requestor (Home Genie is a token requestor & accepts request from the customer for tokenisation of a card and passes it onto the card network to issue a corresponding token) and device. The token does not contain any personal information linked to your card and is generated only when a customer uses a new card for a successful transaction on Home Genie.
                            </div>
                        </div>

                        <div className="faq-item">
                            <div className="faq-question">Is it safe to tokenise my card?</div>
                            <div className="faq-answer">
                                Yes. A tokenised card transaction is considered safer as the actual card details are not shared with the Home Genie during transaction processing . Card information is stored with the authorised card networks or card issuers only and Home Genie does not store your 16-digit card number.
                            </div>
                        </div>

                        <div className="faq-item">
                            <div className="faq-question">Is tokenisation of card mandatory?</div>
                            <div className="faq-answer">
                                No, customer can choose whether or not to tokenise their card.
                            </div>
                        </div>

                        <div className="faq-item">
                            <div className="faq-question">What happens if I don't give consent to secure my card?</div>
                            <div className="faq-answer">
                                If you don't give consent to tokenise your card, you need to enter your card details for every transaction as stipulated under the RBI guidelines.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default SavedCards;
