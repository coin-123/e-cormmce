const express = require("express");
const cors = require("cors");
require("dotenv").config();
const cloudinary = require("./cloudinary.cjs");
const pool = require("./db.cjs");
const uploadRoutes = require("./upload.cjs");
const productRoutes = require("./products.cjs");
const orderRoutes = require("./orders.cjs");

const app = express();
const port = process.env.PORT || 4000;

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { authenticateToken, requireAdmin } = require("./auth.cjs");

// app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173" }));
const allowedOrigins = [
  "http://localhost:5173",
  "https://e-cormmce.vercel.app",
];

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
// app.use("/api/upload", uploadRoutes);
app.use("/api/upload", authenticateToken, requireAdmin, uploadRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});


app.get("/api/health/database", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.status(200).json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error("Database connection check failed:", error.message);
    res.status(503).json({ status: "error", database: "unavailable" });
  }
});


app.get("/api/products", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, name, description, price_cents, currency, image_url, stock_quantity
      FROM products
      WHERE is_active = TRUE
      ORDER BY id
    `);
    res.status(200).json({ products: result.rows });
  } catch (error) {
    console.error("Failed to fetch products:", error.message);
    res.status(500).json({ error: "Unable to fetch products" });
  }
});

app.post("/api/auth/register", async (req, res) => {
  const { firstName, lastName, email, password } = req.body || {};

  if (
  typeof firstName !== "string" ||
  typeof lastName !== "string" ||
  typeof email !== "string" ||
  typeof password !== "string" ||
  !firstName.trim() ||
  !lastName.trim() ||
  !email.trim() ||
  password.length < 8 ||
  !/[A-Z]/.test(password) ||
  !/[a-z]/.test(password) ||
  !/[0-9]/.test(password)
) {
    return res.status(400).json({
  error: "Password must be at least 8 characters and contain an uppercase letter, a lowercase letter, and a number.",
});
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      `INSERT INTO users (first_name, last_name, email, password_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING id, first_name, last_name, email`,
      [
        firstName.trim(),
        lastName.trim(),
        email.trim().toLowerCase(),
        passwordHash,
      ]
    );

    return res.status(201).json({ user: result.rows[0] });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "An account with that email already exists." });
    }

    console.error("Registration failed:", error.message);
    return res.status(500).json({ error: "Unable to create account." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  try {
    const result = await pool.query(
  "SELECT id, first_name, last_name, email, password_hash, role FROM users WHERE email = $1",
  [email.trim().toLowerCase()]
);
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const token = jwt.sign(
  {
    id: user.id,
    email: user.email,
    role: user.role,
  },
  process.env.JWT_SECRET,
  { expiresIn: "1d" }
);

return res.status(200).json({
  user: {
    id: user.id,
    firstName: user.first_name,
    lastName: user.last_name,
    email: user.email,
    role: user.role,
  },
  token,
});
  } catch (error) {
    console.error("Login failed:", error.message);
    return res.status(500).json({ error: "Unable to log in." });
  }
});

app.get("/api/cloudinary-test", async (req, res) => {
  try {
    const result = await cloudinary.api.ping();

    res.json({
      status: "success",
      message: "Cloudinary connected successfully",
      result,
    });
  } catch (error) {
    console.error("Cloudinary connection failed:", error.message);
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
});

app.listen(port, "0.0.0.0", () => {
  console.log(`API server listening on port ${port}`);
});