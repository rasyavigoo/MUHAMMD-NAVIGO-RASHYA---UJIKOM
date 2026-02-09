import express from "express";
import { Login, Register, GetProfile } from "../controller/Auth.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const routerAuth = express.Router();

// Public routes
routerAuth.post("/login", Login);
routerAuth.post("/register", Register);

// Protected routes
routerAuth.get("/profile", verifyToken, GetProfile);

export { routerAuth };
