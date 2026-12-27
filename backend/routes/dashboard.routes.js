import express from "express";
import {
  getDashboardKpis,
  getRecentPayments,
  getPendingCustomers,
} from "../controllers/dashboard.controller.js";

const router = express.Router();

router.get("/kpis", getDashboardKpis);
router.get("/recent-payments", getRecentPayments);
router.get("/pending-customers", getPendingCustomers);

export default router;
