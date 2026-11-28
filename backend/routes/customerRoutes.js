import express from "express";
import {
  createCustomer,
  fetchCustomers,
} from "../controllers/customerController.js";
import protect from "../middleware/authMiddleware.js";
import validate from "../middleware/validateMiddleware.js";
import { customerSchema } from "../validators/customerValidator.js";

const router = express.Router();

// GET - Get logged-in staff's customers
router.get("/", protect, fetchCustomers);

// Add customer
router.post("/", protect, validate(customerSchema), createCustomer);

export default router;
