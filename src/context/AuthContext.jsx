import React, { createContext, useState, useContext } from "react";
import { registerUser, loginUser } from "../services/api.js";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
const [user, setUser] = useState(() => {
  const savedUser = localStorage.getItem("authUser");

  return savedUser ? JSON.parse(savedUser) : null;
});
    const navigate = useNavigate(); // Add this line



  // Sign up
const signup = async (email, password, firstName = "", lastName = "") => {
  const newUser = await registerUser({ firstName, lastName, email, password });
  setUser(newUser);
};



  // Login
const login = async (email, password) => {
  const loggedInUser = await loginUser({ email, password });

  // Save user information
  localStorage.setItem("authUser", JSON.stringify(loggedInUser));

  // Save JWT token separately
  localStorage.setItem("authToken", loggedInUser.token);

  setUser(loggedInUser);

  return loggedInUser;
};



  // Logout
const logout = () => {
  localStorage.removeItem("authUser");
  localStorage.removeItem("authToken");

  setUser(null);

  navigate("/login");
};


  const updateProfile = (updatedUser, oldPassword,) => {
  let users = JSON.parse(localStorage.getItem("users")) || [];
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  if (!currentUser) throw new Error("No user logged in");

  // Ensure both passwords are strings and trimmed
  if ((currentUser.password || "").trim() !== (oldPassword || "").trim()) {
    throw new Error("Old password is incorrect");
  }

  // If password is not being changed, keep the old password
  const finalUser = {
    ...currentUser,
    ...updatedUser,
    password: updatedUser.password ? updatedUser.password : currentUser.password,
  };

  users = users.map((u) =>
    u.email.toLowerCase() === currentUser.email.toLowerCase()
      ? finalUser
      : u
  );

  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("currentUser", JSON.stringify(finalUser));
  setUser(finalUser);
};


  return (
    <AuthContext.Provider value={{ user, signup, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);