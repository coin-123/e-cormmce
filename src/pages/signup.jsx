
import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FcGoogle } from "react-icons/fc";
import Anima from "../components/animated/anima.jsx";
import Nav from "../components/header/nav.jsx";
import Footer from "../components/footer/footer.jsx";
import frame1 from "../assets/phocart.png";
import logoImg from "../assets/Exclusive.png";

const signupLinks = [
  { label: "Home", path: "/" },
  { label: "About", path: "/about" },
  { label: "Contact", path: "/contact" },
  { label: "Sign Up", path: "/signup" },
];

const icons = [];

const Signup = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/";

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  // Check password requirements
  const passwordRules = [
    {
      label: "At least 8 characters",
      valid: password.length >= 8,
    },
    {
      label: "At least one uppercase letter (A-Z)",
      valid: /[A-Z]/.test(password),
    },
    {
      label: "At least one lowercase letter (a-z)",
      valid: /[a-z]/.test(password),
    },
    {
      label: "At least one number (0-9)",
      valid: /[0-9]/.test(password),
    },
  ];

  const passwordIsValid = passwordRules.every((rule) => rule.valid);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!passwordIsValid) {
      setError("Please meet all password requirements.");
      return;
    }

    try {
      await signup(email, password, firstName, lastName);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || "Signup failed");
    }
  };

  return (
    <section className="flex flex-col items-center justify-center w-full">
      <Anima />

      <Nav
        logo={logoImg}
        links={signupLinks}
        bgColor=""
        textColor=""
        showSearch={false}
        icons={icons}
      />

      {/* Signup Content */}
      <div className="flex flex-col md:flex-row items-center justify-center w-full flex-grow h-auto md:h-[550px] mt-[4rem] mb-[5rem] px-4">

        {/* Left Side (Image) */}
        <div className="flex items-center justify-center w-full md:w-[55%] h-[250px] md:h-full mb-6 md:mb-0">
          <img
            src={frame1}
            alt="Signup"
            className="w-full h-full object-contain"
          />
        </div>

        {/* Right Side (Form) */}
        <div className="flex flex-col items-center justify-center w-full md:w-[40%] px-6">
          <div className="mb-6 text-center md:text-left">
            <h1 className="text-2xl md:text-3xl font-bold mb-[10px]">
              Create an account
            </h1>

            <p className="text-gray-600 text-sm md:text-base">
              Enter your details below
            </p>

            {error && (
              <div className="mb-3 mt-3 text-red-600" role="alert">
                {error}
              </div>
            )}
          </div>

          <div className="flex items-center justify-center w-full md:w-[80%]">
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-6 w-full"
              name="form"
            >
              <input
                type="text"
                placeholder="FirstName"
                required
                className="border-b border-b-gray-300 pb-2 outline-0"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />

              <input
                type="text"
                placeholder="lastName"
                required
                className="border-b border-b-gray-300 pb-2 outline-0"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />

              <input
                type="email"
                placeholder="Email"
                required
                className="border-b border-gray-300 pb-2 outline-0"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <input
                type="password"
                placeholder="Password"
                required
                minLength={8}
                className="border-b border-gray-300 pb-2 outline-0"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
              />

              {/* Password Requirements */}
              <div className="text-sm -mt-4">
                <p className="font-semibold text-gray-700 mb-2">
                  Password must contain:
                </p>

                <ul className="space-y-2" aria-live="polite">
                  {passwordRules.map((rule) => (
                    <li
                      key={rule.label}
                      className={`flex items-center gap-2 ${
                        rule.valid ? "text-green-600" : "text-gray-500"
                      }`}
                    >
                      <span className="font-bold">
                        {rule.valid ? "✓" : "○"}
                      </span>
                      {rule.label}
                    </li>
                  ))}
                </ul>
              </div>

              <input
                type="submit"
                value="Create Account"
                className="px-4 py-2 bg-[rgba(219,68,68,1)] text-white rounded-md cursor-pointer hover:bg-[#cd5858] transition"
              />

              {/* <span className="flex items-center justify-center border rounded-md border-gray-300 px-4 py-2 cursor-pointer bg-gray-200">
                <FcGoogle size={24} className="mr-2" />

                <button
                  type="button"
                  onClick={() => prompt("Button clicked!")}
                  className="font-medium cursor-pointer bg-transparent text-gray-400 "
                >
                  Continue with Google
                </button>
              </span> */}

              <div className="flex text-gray-400 items-center justify-center text-sm">
                <p className="mr-[10px]">Already have account?</p>

                <Link
                  to="/login"
                  className="underline hover:text-black transition ease-in-out duration-300"
                >
                  Log In
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>

      <Footer />
    </section>
  );
};

export default Signup;
