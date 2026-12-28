import express from "express";
import { getAllPaymentHistory } from "../controllers/paymentHistoryController.js";

const router = express.Router();

// Get all payment history
router.get("/", getAllPaymentHistory);

export default router;
