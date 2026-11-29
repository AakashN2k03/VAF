import express from "express";

import {
  createCustomer,
  fetchCustomers,
  editCustomer,
  removeCustomer,
} from "../controllers/customerController.js";

import protect from "../middleware/authMiddleware.js";
import validate from "../middleware/validateMiddleware.js";
import { customerSchema } from "../validators/customerValidator.js";

const router = express.Router();

router.get("/", protect, fetchCustomers);

router.post("/", protect, validate(customerSchema), createCustomer);

router.put("/:id", protect, validate(customerSchema), editCustomer);

// DELETE - Soft delete customer
router.delete("/:id", protect, removeCustomer);

export default router;
