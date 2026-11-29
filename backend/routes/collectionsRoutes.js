import express from "express";
import { getCollectionsController } from "../controllers/collectionsController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// GET - Fetch collections
router.get("/", protect, getCollectionsController);

export default router;
