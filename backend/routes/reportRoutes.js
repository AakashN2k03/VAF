import express from "express";
import {
  getCollectionsReportController,
  getNotPaidReportController,
  getNewCustomersReportController,
} from "../controllers/reportController.js";
import protect from "../middleware/authMiddleware.js";
import { validateQuery } from "../middleware/validateMiddleware.js";
import { dateRangeSchema } from "../validators/reportValidator.js";

const router = express.Router();

// GET - Collections report (paid + pending) for a date range
router.get(
  "/collections",
  protect,
  validateQuery(dateRangeSchema),
  getCollectionsReportController,
);

// GET - Not paid report (installments due in a date range that are still unpaid)
router.get(
  "/not-paid",
  protect,
  validateQuery(dateRangeSchema),
  getNotPaidReportController,
);

// GET - New customers who joined in a date range
router.get(
  "/new-customers",
  protect,
  validateQuery(dateRangeSchema),
  getNewCustomersReportController,
);

export default router;
