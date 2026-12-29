import express from "express";
import {
  getDashboardKpis,
  getRecentPayments,
  getPendingCustomers,
  getPendingCustomerList,
  getCollectionOverview,
  getWeeklyCollectionTrends,
} from "../controllers/dashboard.controller.js";

const router = express.Router();

router.get("/kpis", getDashboardKpis);
router.get("/recent-payments", getRecentPayments);

// Dashboard preview
router.get("/pending-customers", getPendingCustomers);

// Modal: server-side pagination
router.get("/pending-customers/list", getPendingCustomerList);

router.get("/collection-overview", getCollectionOverview);
router.get("/weekly-collection-trends", getWeeklyCollectionTrends);

export default router;
