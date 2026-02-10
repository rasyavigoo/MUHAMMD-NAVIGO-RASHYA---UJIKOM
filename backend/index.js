import "dotenv/config";
import express from "express";
import cors from "cors";

import { routerAuth } from "./src/routes/Auth.js";
import { routerUser } from "./src/routes/User.js";
import { routerRoom } from "./src/routes/Room.js";
import { routerBooking } from "./src/routes/Booking.js";
import { routerPayment } from "./src/routes/Payment.js";
// Express setup
const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/auth", routerAuth);
app.use("/users", routerUser);
app.use("/rooms", routerRoom);
app.use("/bookings", routerBooking);
app.use("/payments", routerPayment);

// Health check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Backend Ujikom API - Apartment Booking System",
    endpoints: {
      auth: "/auth (login, register, profile)",
      users: "/users (CRUD - Admin only)",
      rooms: "/rooms (CRUD - GET public, others Admin/Staff)",
      bookings: "/bookings (CRUD + check-in/out workflow)",
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Endpoint tidak ditemukan",
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Internal server error",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

app.listen(port, () => {
  console.log(`Server berjalan di http://localhost:${port}`);
});
