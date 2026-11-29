import express from "express";
import { createLoanController } from "../controllers/loanController.js";
import protect from "../middleware/authMiddleware.js";
import validate from "../middleware/validateMiddleware.js";
import { loanSchema } from "../validators/loanValidator.js";

const router = express.Router();

// POST - Create a new loan
router.post("/", protect, validate(loanSchema), createLoanController);

export default router;
