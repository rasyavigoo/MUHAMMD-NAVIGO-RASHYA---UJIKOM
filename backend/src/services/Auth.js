import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../config/db.js";
import config from "../config/config.cjs";

// Login user
const loginUser = async (email, password) => {
  const [users] = await db.query("SELECT * FROM users WHERE email = ?", [
    email,
  ]);

  if (users.length === 0) {
    throw new Error("Email atau password salah");
  }

  const user = users[0];

  const isValidPassword = await bcrypt.compare(password, user.password);

  if (!isValidPassword) {
    throw new Error("Email atau password salah");
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    config.jwt.secret,
    { expiresIn: config.jwt.expires_in },
  );

  return {
    token,
    user: {
      id: user.id,
      nama: user.nama,
      email: user.email,
      role: user.role,
    },
  };
};

// Register user
const registerUser = async (userData) => {
  const { nama, email, password, role = "user" } = userData;

  // Check if email already exists
  const [existingUsers] = await db.query(
    "SELECT id FROM users WHERE email = ?",
    [email],
  );

  if (existingUsers.length > 0) {
    throw new Error("Email sudah terdaftar");
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Insert user
  const [result] = await db.query(
    "INSERT INTO users (nama, email, password, role) VALUES (?, ?, ?, ?)",
    [nama, email, hashedPassword, role],
  );

  return {
    id: result.insertId,
    nama,
    email,
    role,
  };
};

// Get user profile
const getUserProfile = async (userId) => {
  const [users] = await db.query(
    "SELECT id, nama, email, role, created_at, updated_at FROM users WHERE id = ?",
    [userId],
  );

  if (users.length === 0) {
    throw new Error("User tidak ditemukan");
  }

  return users[0];
};

export { loginUser, registerUser, getUserProfile };
