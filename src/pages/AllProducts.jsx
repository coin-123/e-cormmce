
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaStar } from "react-icons/fa";
import { motion } from "framer-motion";
import Nav from "../components/header/navbarapp.jsx";
import Footer from "../components/footer/footer.jsx";


import frame5 from "../assets/eye.png";
import frame9 from "../assets/Wishlist.png";
import frame13 from "../assets/cam.png";

import { useStore } from "../context/StoreContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { showToast } from "../context/Toast.jsx";
import { formatPrice } from "../utils/currency.js";
import { getProducts } from "../services/api.js";

export default function AllProducts() {
  const { addToWishlist } = useStore();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const totalStars = 5;

  const [ratings, setRatings] = useState(() => {
    const saved = localStorage.getItem("productRatings");
    return saved ? JSON.parse(saved) : {};
  });

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem("productRatings", JSON.stringify(ratings));
  }, [ratings]);

  useEffect(() => {
    getProducts()
      .then((items) => {
        setProducts(
          items.map((item) => ({
            ...item,
            price: item.price_cents / 100,
            image: item.image_url || frame13,
          }))
        );
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  const handleRating = (id, starIndex) => {
    setRatings((prev) => ({
      ...prev,
      [id]: starIndex,
    }));
  };

  const handleAddToCart = (product) => {
    if (!user) {
      navigate("/signup");
    } else {
      addToCart(product);
      showToast("✅ Operation successful!", "success");
    }
  };

  const handleAddToWishlist = (product) => {
    if (!user) {
      navigate("/signup");
    } else {
      addToWishlist(product);
      showToast("✅ Added Item to Wishlist", "success");
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full min-h-screen py-12"
    >
      <div className="w-[90%] mx-auto">

        <Nav />


        {/* Heading */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="text-red-500 mb-4 hover:underline"
          >
            ← Go Back
          </button>

          <h1 className="text-2xl font-bold text-red-500">
            All Products
          </h1>

          <p className="text-gray-500 mt-2">
            Explore our complete collection of products.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <p role="status">Loading products...</p>
        )}

        {/* Error */}
        {error && (
          <p role="alert">{error}</p>
        )}

        {/* Empty state */}
        {!loading && !error && products.length === 0 && (
          <p>No products are available yet.</p>
        )}

        {/* Products Grid */}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">

            {products.map((product) => (
              <div
                key={product.id}
                className="flex flex-col items-center justify-between bg-gray-200 rounded-lg overflow-hidden group"
              >

                {/* Top Icons */}
                <div className="flex items-center justify-end gap-2 w-full px-2 py-2">

                  <motion.img
                    src={frame5}
                    alt="View"
                    whileHover={{ scale: 1.2 }}
                    className="cursor-pointer"
                  />

                  <motion.img
                    src={frame9}
                    alt="Wishlist"
                    whileHover={{ scale: 1.2 }}
                    className="cursor-pointer"
                    onClick={() => handleAddToWishlist(product)}
                  />

                </div>

                {/* Product Image */}
                <div className="flex items-center justify-center h-40 bg-white w-full">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full object-contain"
                  />
                </div>

                {/* Add to Cart */}
                <div className="w-full">
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="w-full bg-black text-white py-2 text-sm font-medium hover:bg-gray-800 transition block md:hidden group-hover:md:block"
                  >
                    Add To Cart
                  </button>
                </div>

                {/* Product Details */}
                <div className="p-3 bg-white w-full text-center">

                  <p className="font-medium">
                    {product.name}
                  </p>

                  <p className="text-red-500">
                    {formatPrice(product.price)}
                  </p>

                  {/* Ratings */}
                  <div className="flex justify-center gap-1 mt-2 text-lg">
                    {[...Array(totalStars)].map((_, starIdx) => (
                      <FaStar
                        key={starIdx}
                        onClick={() =>
                          handleRating(product.id, starIdx)
                        }
                        className={
                          ratings[product.id] !== undefined &&
                          starIdx <= ratings[product.id]
                            ? "text-yellow-400 cursor-pointer"
                            : "text-gray-400 cursor-pointer"
                        }
                      />
                    ))}
                  </div>

                </div>
              </div>
            ))}

          </div>
        )}

        <Footer />

      </div>
    </motion.section>
  );
}
