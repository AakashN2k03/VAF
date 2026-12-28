import express from "express";
import {
  getReportController,
  getReportCustomersController,
} from "../controllers/reportController.js";
import protect from "../middleware/authMiddleware.js";
import { validateQuery } from "../middleware/validateMiddleware.js";
import { reportQuerySchema } from "../validators/reportValidator.js";

const router = express.Router();

// GET - One report for the selected dropdown values
router.get("/", protect, validateQuery(reportQuerySchema), getReportController);

// GET - Customers for the Customer statement dropdown
router.get("/customers", protect, getReportCustomersController);

export default router;
