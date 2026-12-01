
import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

import AdminRoute from "./admin/components/AdminRoute";
import AdminLayout from "./admin/components/AdminLayout";
import AdminDashboard from "./admin/pages/AdminDashboard";
import AdminProducts from "./admin/pages/AdminProducts";

const Home = lazy(() =>
  import("./pages/Home.jsx").then((module) => ({ default: module.Home }))
);
const About = lazy(() =>
  import("./pages/About.jsx").then((module) => ({ default: module.About }))
);
const Signup = lazy(() => import("./pages/signup.jsx"));
const Login = lazy(() => import("./pages/login.jsx"));
const Contactus = lazy(() => import("./pages/contactus.jsx"));
const WishlistPage = lazy(() => import("./pages/wishlist.jsx"));
const Cart = lazy(() => import("./pages/cart.jsx"));
const Checkout = lazy(() => import("./pages/checkout.jsx"));
const NewArrival = lazy(() => import("./pages/newArrival.jsx"));
const Account = lazy(() => import("./pages/account.jsx"));
const AllProducts = lazy(() => import("./pages/AllProducts.jsx"));




function App() {

  return (
    <>
    <Suspense fallback={<div role="status">Loading page...</div>}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<AllProducts />} />
        <Route path="/about" element={<About />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/contactus" element={<Contactus />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/newArrival" element={<NewArrival />} />
        <Route path="/account" element={<Account />} />
        {/* Protected Admin Routes */}
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
 
    {/* <Signupnav /> */}
    </>
  )
}

export default App
