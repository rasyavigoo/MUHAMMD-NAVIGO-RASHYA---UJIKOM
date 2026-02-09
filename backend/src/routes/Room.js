import express from "express";
import {
  GetAllRooms,
  GetRoom,
  CreateRoom,
  UpdateRoom,
  DeleteRoom,
} from "../controller/Room.js";
import { verifyToken, requireRole } from "../middleware/authMiddleware.js";

const routerRoom = express.Router();

// Public routes
routerRoom.get("/", GetAllRooms);
routerRoom.get("/:id", GetRoom);

// Protected routes (Admin/Staff Only)
routerRoom.post("/", verifyToken, requireRole("admin", "staff"), CreateRoom);
routerRoom.put("/:id", verifyToken, requireRole("admin", "staff"), UpdateRoom);
routerRoom.delete(
  "/:id",
  verifyToken,
  requireRole("admin", "staff"),
  DeleteRoom,
);

export { routerRoom };
