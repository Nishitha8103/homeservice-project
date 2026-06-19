import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    try {
      const storedCart = localStorage.getItem('cart');
      return storedCart ? JSON.parse(storedCart) : [];
    } catch (error) {
      console.error('Error parsing cart from localStorage:', error);
      return [];
    }
  });
  const [showCartNotification, setShowCartNotification] = useState(false);
  const [lastAddedItem, setLastAddedItem] = useState(null);

  // Removed the retrieval checking useEffect since we now use lazy initialization

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product, showNotification = true) => {
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
      setCart(cart.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1, selected: true }]);
    }
    setLastAddedItem(product);
    if (showNotification) {
      setShowCartNotification(true);
      setTimeout(() => setShowCartNotification(false), 3000);
    }
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      setCart(cart.map(item =>
        item.id === productId ? { ...item, quantity } : item
      ));
    }
  };

  const toggleSelection = (productId) => {
    setCart(cart.map(item =>
      item.id === productId ? { ...item, selected: !item.selected } : item
    ));
  };

  const selectAll = (isSelected) => {
    setCart(cart.map(item => ({ ...item, selected: isSelected })));
  };

  const clearCart = () => {
    setCart([]);
  };

  const getTotal = () => {
    return cart
      .filter(item => item.selected !== false) // Only count selected items
      .reduce((total, item) => {
        const price = item.discount_price ||
          (item.discount ? item.price * (1 - item.discount / 100) : item.price);
        return total + (price * item.quantity);
      }, 0);
  };

  const getItemCount = () => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  };

  const value = {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    toggleSelection,
    selectAll,
    clearCart,
    getTotal,
    getItemCount,
    showCartNotification,
    lastAddedItem,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

