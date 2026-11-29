import express from "express";
import {
  getCollectionsController,
  createCollectionPaymentController,
} from "../controllers/collectionsController.js";
import protect from "../middleware/authMiddleware.js";
import validate from "../middleware/validateMiddleware.js";
import { collectionPaymentSchema } from "../validators/collectionValidator.js";

const router = express.Router();

// GET - Fetch collections
router.get("/", protect, getCollectionsController);
router.post(
  "/:loanId/payments",
  protect,
  validate(collectionPaymentSchema),
  createCollectionPaymentController,
);

export default router;
