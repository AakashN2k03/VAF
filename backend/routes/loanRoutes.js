import express from "express";
import {
  createLoanController,
  getLoansController,
  stopLoanController,
} from "../controllers/loanController.js";
import protect from "../middleware/authMiddleware.js";
import validate from "../middleware/validateMiddleware.js";
import { loanSchema } from "../validators/loanValidator.js";

const router = express.Router();

router.post("/", protect, validate(loanSchema), createLoanController);
router.get("/", protect, getLoansController);
router.patch("/:id/stop", protect, stopLoanController);

export default router;
