import express from "express";
import { login, logout } from "../controllers/authController.js";

const router = express.Router();

// Login API
router.post("/login", login);

// Logout API
router.post("/logout", logout);

export default router;
