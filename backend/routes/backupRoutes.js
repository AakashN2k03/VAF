import express from "express";
import protect from "../middleware/authMiddleware.js";

import { createBackup, getBackups } from "../controllers/backupController.js";

const router = express.Router();

// Create a database backup
router.post("/", protect, createBackup);

// Get all available backups
router.get("/", protect, getBackups);

export default router;
