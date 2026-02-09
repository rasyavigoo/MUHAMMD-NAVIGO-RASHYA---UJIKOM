import bcrypt from "bcryptjs";
import db from "../config/db.js";

// Get all users
const getAllUsers = async () => {
  const [users] = await db.query(
    "SELECT id, nama, email, role, created_at, updated_at FROM users ORDER BY id DESC",
  );
  return users;
};

// Get user by ID
const getUserById = async (id) => {
  const [users] = await db.query(
    "SELECT id, nama, email, role, created_at, updated_at FROM users WHERE id = ?",
    [id],
  );

  if (users.length === 0) {
    throw new Error("User tidak ditemukan");
  }

  return users[0];
};

// Create user
const createUser = async (userData) => {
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

// Update user
const updateUser = async (id, userData) => {
  const { nama, email, password, role } = userData;

  // Check if user exists
  const [existingUsers] = await db.query("SELECT id FROM users WHERE id = ?", [
    id,
  ]);

  if (existingUsers.length === 0) {
    throw new Error("User tidak ditemukan");
  }

  // Check if email already used by another user
  if (email) {
    const [emailCheck] = await db.query(
      "SELECT id FROM users WHERE email = ? AND id != ?",
      [email, id],
    );
    if (emailCheck.length > 0) {
      throw new Error("Email sudah digunakan user lain");
    }
  }

  // Build update query dynamically
  const updates = [];
  const values = [];

  if (nama) {
    updates.push("nama = ?");
    values.push(nama);
  }
  if (email) {
    updates.push("email = ?");
    values.push(email);
  }
  if (password) {
    updates.push("password = ?");
    values.push(await bcrypt.hash(password, 10));
  }
  if (role) {
    updates.push("role = ?");
    values.push(role);
  }

  if (updates.length === 0) {
    throw new Error("Tidak ada data yang diupdate");
  }

  values.push(id);

  await db.query(`UPDATE users SET ${updates.join(", ")} WHERE id = ?`, values);

  return await getUserById(id);
};

// Delete user
const deleteUser = async (id) => {
  // Check if user exists
  const [existingUsers] = await db.query("SELECT id FROM users WHERE id = ?", [
    id,
  ]);

  if (existingUsers.length === 0) {
    throw new Error("User tidak ditemukan");
  }

  await db.query("DELETE FROM users WHERE id = ?", [id]);

  return { id };
};

export { getAllUsers, getUserById, createUser, updateUser, deleteUser };
