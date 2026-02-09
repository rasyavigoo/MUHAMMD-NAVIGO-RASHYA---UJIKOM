import express from "express";
import {
  GetAllUsers,
  GetUser,
  CreateUser,
  UpdateUser,
  DeleteUser,
} from "../controller/User.js";
import { verifyToken, requireRole } from "../middleware/authMiddleware.js";

const routerUser = express.Router();

// All routes require authentication and admin role
routerUser.use(verifyToken);
routerUser.use(requireRole("admin"));

// CRUD routes
routerUser.get("/", GetAllUsers);
routerUser.get("/:id", GetUser);
routerUser.post("/", CreateUser);
routerUser.put("/:id", UpdateUser);
routerUser.delete("/:id", DeleteUser);

export { routerUser };
