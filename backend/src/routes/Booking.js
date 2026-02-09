import express from "express";
import {
  GetAllBookings,
  GetBooking,
  CreateBooking,
  UpdateBooking,
  DeleteBooking,
  ApproveBooking,
  RejectBooking,
  CheckIn,
  CheckOut,
} from "../controller/Booking.js";
import { verifyToken, requireRole } from "../middleware/authMiddleware.js";

const routerBooking = express.Router();

// Protected routes (All require login)
routerBooking.use(verifyToken);

routerBooking.get("/", GetAllBookings);
routerBooking.get("/:id", GetBooking);
routerBooking.post("/", CreateBooking);
routerBooking.put("/:id", UpdateBooking);
routerBooking.delete("/:id", DeleteBooking);

// Admin/Staff only routes
routerBooking.post(
  "/:id/approve",
  requireRole("admin", "staff"),
  ApproveBooking,
);
routerBooking.post(
  "/:id/reject",
  requireRole("admin", "staff"),
  RejectBooking,
);
routerBooking.post(
  "/:id/check-in",
  requireRole("admin", "staff"),
  CheckIn,
);
routerBooking.post(
  "/:id/check-out",
  requireRole("admin", "staff"),
  CheckOut,
);

export { routerBooking };
