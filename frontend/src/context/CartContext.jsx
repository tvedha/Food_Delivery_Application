import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('food_erp_cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  useEffect(() => {
    localStorage.setItem('food_erp_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (food, quantity = 1) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find(item => item.id === food.id);
      if (existingItem) {
        return prevCart.map(item => 
          item.id === food.id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prevCart, { ...food, quantity }];
    });
  };

  const updateQuantity = (id, quantity) => {
    setCart(prevCart => {
      if (quantity <= 0) return prevCart.filter(item => item.id !== id);
      return prevCart.map(item => item.id === id ? { ...item, quantity } : item);
    });
  };

  const removeFromCart = (id) => {
    setCart(prevCart => prevCart.filter(item => item.id !== id));
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider value={{
      cart,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      cartTotal,
      cartCount
    }}>
      {children}
    </CartContext.Provider>
  );
};
