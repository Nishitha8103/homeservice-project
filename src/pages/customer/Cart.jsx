import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { useCart } from '../../contexts/CartContext';
import './Customer.css';

const Cart = () => {
  const navigate = useNavigate();
  const { cart, removeFromCart, updateQuantity, toggleSelection, selectAll, getTotal, clearCart } = useCart();
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [itemToRemove, setItemToRemove] = useState(null);

  const confirmRemove = (item) => {
    setItemToRemove(item);
    setShowRemoveModal(true);
  };

  const handleRemove = () => {
    if (itemToRemove) {
      removeFromCart(itemToRemove.id);
      setShowRemoveModal(false);
      setItemToRemove(null);
    }
  };

  const handleCheckout = () => {
    if (selectedItemsCount === 0) return;
    navigate('/customer/checkout');
  };

  const selectedItemsCount = cart.filter(item => item.selected !== false).length;
  const isAllSelected = cart.length > 0 && selectedItemsCount === cart.length;

  if (cart.length === 0) {
    return (
      <Layout>
        <div className="page-background" />
        <div className="cart-page">
          <h1>Shopping Cart</h1>
          <div className="empty-cart">
            <p>Your cart is empty.</p>
            <button className="btn-primary" onClick={() => navigate('/customer/home')}>
              Continue Shopping
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="page-background" />
      <div className="cart-page">
        <h1>Shopping Cart</h1>
        <div className="cart-container">
          {/* Left Side - Cart Items */}
          <div className="cart-items-section">
            {/* Select All Toggle */}
            <div className="select-all-container">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  onChange={(e) => selectAll(e.target.checked)}
                />
                <span>Select All ({selectedItemsCount}/{cart.length} items)</span>
              </label>
            </div>

            <div className="cart-items">
              {cart.map(item => (
                <div key={item.id} className={`cart-item ${item.selected === false ? 'unselected' : ''}`}>
                  <div className="cart-item-checkbox">
                    <input
                      type="checkbox"
                      checked={item.selected !== false}
                      onChange={() => toggleSelection(item.id)}
                    />
                  </div>
                  <div className="cart-item-image">
                    <img src={item.image} alt={item.name} />
                  </div>
                  <div className="cart-item-details">
                    <h3>{item.name}</h3>
                    <p className="cart-item-price">Rs. {item.price}</p>
                    {item.discount && (
                      <p className="cart-item-discount">Save {item.discount}%</p>
                    )}
                  </div>
                  <div className="cart-item-quantity">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="quantity-btn"
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="quantity-btn"
                    >
                      +
                    </button>
                  </div>
                  <div className="cart-item-total">
                    <p>Rs. {(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                  <button
                    onClick={() => confirmRemove(item)}
                    className="remove-btn"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Right Side - Order Summary */}
          <div className="cart-summary-section">
            <div className="cart-summary">
              <h2>Order Summary</h2>
              <div className="summary-row">
                <span>Subtotal:</span>
                <span>Rs. {getTotal().toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping:</span>
                <span>Rs. {selectedItemsCount > 0 ? '50' : '0'}</span>
              </div>
              <div className="summary-row">
                <span>Tax:</span>
                <span>Rs. {(getTotal() * 0.18).toFixed(2)}</span>
              </div>
              <div className="summary-row total">
                <span>Total:</span>
                <span>Rs. {(getTotal() + (selectedItemsCount > 0 ? 50 : 0) + (getTotal() * 0.18)).toFixed(2)}</span>
              </div>

              {/* Place Order Button */}
              <button
                className={`place-order-btn ${selectedItemsCount === 0 ? 'disabled' : ''}`}
                onClick={handleCheckout}
                disabled={selectedItemsCount === 0}
              >
                Place Order ({selectedItemsCount})
              </button>

              <button className="btn-secondary" onClick={clearCart}>
                Clear Cart
              </button>
            </div>
          </div>
        </div>
      </div>

      {showRemoveModal && (
        <div className="modal-overlay" onClick={() => setShowRemoveModal(false)}>
          <div className="modal-content remove-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-x" onClick={() => setShowRemoveModal(false)}>&times;</button>
            <h2>Remove Item</h2>
            <p className="remove-message">Are you sure you want to remove this item?</p>
            <div className="modal-actions-row">
              <button className="btn-confirm-remove" onClick={handleRemove}>
                REMOVE
              </button>
              <button className="btn-cancel-remove" onClick={() => setShowRemoveModal(false)}>
                CANCEL
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Cart;

