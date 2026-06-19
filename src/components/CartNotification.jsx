import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import './CartNotification.css';

const CartNotification = () => {
  const { showCartNotification, lastAddedItem } = useCart();

  if (!showCartNotification || !lastAddedItem) {
    return null;
  }

  return (
    <div className="cart-notification">
      <div className="notification-content">
        <span>✓ {lastAddedItem.name} added to cart!</span>
        <Link to="/customer/cart" className="notification-link">GOTO CART</Link>
      </div>
    </div>
  );
};

export default CartNotification;

