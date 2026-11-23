// context/StoreContext.jsx
import React, { createContext, useState, useContext, useEffect } from "react";
import { useAuth } from "./AuthContext.jsx";

const StoreContext = createContext();

export const StoreProvider = ({ children }) => {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [loadedWishlistKey, setLoadedWishlistKey] = useState(null);

  const wishlistKey = user?.email
    ? `wishlist_${user.email.toLowerCase()}`
    : "wishlist_guest";

  useEffect(() => {
    const savedWishlist = localStorage.getItem(wishlistKey);
    setWishlist(savedWishlist ? JSON.parse(savedWishlist) : []);
    setLoadedWishlistKey(wishlistKey);
  }, [wishlistKey]);

  useEffect(() => {
    if (loadedWishlistKey === wishlistKey) {
      localStorage.setItem(wishlistKey, JSON.stringify(wishlist));
    }
  }, [wishlist, wishlistKey, loadedWishlistKey]);

  const addToWishlist = (product) => {
    if (!product || product.id == null) {
      throw new Error("Cannot add an invalid product to the wishlist");
    }

    setWishlist((currentWishlist) =>
      currentWishlist.some((item) => item.id === product.id)
        ? currentWishlist
        : [...currentWishlist, product]
    );
  };

  const removeFromWishlist = (id) => {
    setWishlist((currentWishlist) =>
      currentWishlist.filter((product) => product.id !== id)
    );
  };

  return (
    <StoreContext.Provider value={{ wishlist, addToWishlist, removeFromWishlist }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => useContext(StoreContext);
