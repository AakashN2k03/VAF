import express from "express";
import { getDashboardKpis } from "../controllers/dashboard.controller.js";

const router = express.Router();

// GET dashboard KPI data
router.get("/kpis", getDashboardKpis);

export default router;
