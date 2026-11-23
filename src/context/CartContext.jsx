import React, { createContext, useState, useEffect, useContext } from "react";
import { useAuth } from "./AuthContext";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState([]);
  const [loadedCartKey, setLoadedCartKey] = useState(null);

  const cartKey = user?.email ? `cart_${user.email.toLowerCase()}` : "cart_guest";

  useEffect(() => {
    const savedCart = localStorage.getItem(cartKey);
    setCart(savedCart ? JSON.parse(savedCart) : []);
    setLoadedCartKey(cartKey);
  }, [cartKey]);

  useEffect(() => {
    if (loadedCartKey === cartKey) {
      localStorage.setItem(cartKey, JSON.stringify(cart));
    }
  }, [cart, cartKey, loadedCartKey]);

  const addToCart = (product) => {
    if (!product || product.id == null || !Number.isFinite(product.price) || product.price < 0) {
      throw new Error("Cannot add an invalid product to the cart");
    }

    setCart((currentCart) => {
      const existing = currentCart.find((item) => item.id === product.id);
      return existing
        ? currentCart.map((item) =>
            item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
          )
        : [...currentCart, { ...product, quantity: 1 }];
    });
  };

  return (
    <CartContext.Provider value={{ cart, setCart, addToCart, user }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
