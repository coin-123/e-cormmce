import { useState } from "react";
import { Link } from "react-router-dom";
import Nav from "../components/header/navbarapp.jsx";
import Footer from "../components/footer/footer.jsx";
import { useCart } from "../context/CartContext.jsx";
import { formatPrice } from "../utils/currency.js";

const initialDetails = {
  fullName: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  postalCode: "",
  country: "",
};

const Checkout = () => {
  const { cart } = useCart();
  const [details, setDetails] = useState(initialDetails);
  const [step, setStep] = useState("details");
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setDetails((currentDetails) => ({ ...currentDetails, [name]: value }));
  };

  const handleReview = (event) => {
    event.preventDefault();
    setStep("review");
  };

  const fields = [
    { name: "fullName", label: "Full name", type: "text", autoComplete: "name" },
    { name: "email", label: "Email address", type: "email", autoComplete: "email" },
    { name: "phone", label: "Phone number", type: "tel", autoComplete: "tel" },
    { name: "address", label: "Street address", type: "text", autoComplete: "street-address" },
    { name: "city", label: "City", type: "text", autoComplete: "address-level2" },
    { name: "postalCode", label: "Postal code", type: "text", autoComplete: "postal-code" },
    { name: "country", label: "Country", type: "text", autoComplete: "country-name" },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="w-[90%] max-w-6xl mx-auto flex-1 py-10">
        <p className="text-sm text-gray-500 mb-2">
          <Link to="/cart" className="hover:text-black">Cart</Link>
          {" / "}Checkout
        </p>
        <h1 className="text-3xl font-semibold mb-8">Checkout</h1>

        {cart.length === 0 ? (
          <div className="border rounded-lg p-8 text-center">
            <p className="text-gray-600 mb-4">Your cart is empty.</p>
            <Link
              to="/"
              className="inline-block bg-red-500 text-white rounded px-5 py-3 hover:bg-red-600"
            >
              Continue shopping
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <section className="border rounded-lg p-6">
              {step === "details" ? (
                <>
                  <h2 className="text-xl font-semibold mb-5">Delivery details</h2>
                  <form onSubmit={handleReview} className="grid gap-4 sm:grid-cols-2">
                    {fields.map((field) => (
                      <label key={field.name} className="flex flex-col gap-1">
                        <span className="text-sm font-medium">{field.label}</span>
                        <input
                          required
                          type={field.type}
                          name={field.name}
                          autoComplete={field.autoComplete}
                          value={details[field.name]}
                          onChange={handleChange}
                          className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-400"
                        />
                      </label>
                    ))}
                    <button
                      type="submit"
                      className="sm:col-span-2 w-full bg-red-500 text-white rounded-md px-5 py-3 hover:bg-red-600"
                    >
                      Review order
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="text-xl font-semibold">Review your order</h2>
                    <button
                      type="button"
                      onClick={() => setStep("details")}
                      className="text-sm text-red-600 underline"
                    >
                      Edit details
                    </button>
                  </div>
                  <div className="border-b pb-5 mb-5 text-sm leading-6">
                    <p className="font-medium">{details.fullName}</p>
                    <p>{details.email} · {details.phone}</p>
                    <p>{details.address}</p>
                    <p>{details.city}, {details.postalCode}</p>
                    <p>{details.country}</p>
                  </div>
                  <div className="space-y-4">
                    {cart.map((item) => (
                      <div key={item.id} className="flex justify-between gap-4 text-sm">
                        <span>{item.name} × {item.quantity}</span>
                        <span>{formatPrice(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t mt-5 pt-4 flex justify-between font-semibold">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-3">
                    Shipping and taxes will be calculated by the backend.
                  </p>
                </>
              )}
            </section>

            <aside className="border rounded-lg p-6 h-fit">
              <h2 className="text-xl font-semibold mb-5">Order summary</h2>
              <div className="space-y-4">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between gap-4 text-sm">
                    <span>{item.name} × {item.quantity}</span>
                    <span>{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t mt-5 pt-4 flex justify-between">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <p className="text-sm text-gray-500 mt-3">
                Shipping and taxes are not included yet.
              </p>
              {step === "review" && (
                <button
                  type="button"
                  disabled
                  title="Order placement will be available after backend and payment integration."
                  className="w-full mt-6 bg-gray-300 text-gray-600 rounded-md px-5 py-3 cursor-not-allowed"
                >
                  Order placement coming soon
                </button>
              )}
            </aside>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Checkout;
