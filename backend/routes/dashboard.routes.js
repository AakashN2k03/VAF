import express from "express";

import {
  getDashboardKpis,
  getRecentPayments,
} from "../controllers/dashboard.controller.js";

const router = express.Router();

// Dashboard KPI API
router.get("/kpis", getDashboardKpis);

// Recent Payments API
router.get("/recent-payments", getRecentPayments);

export default router;
