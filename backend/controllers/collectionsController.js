import {
  getCollections,
  recordCollectionPayment,
} from "../services/collectionsService.js";

// Get collections
export const getCollectionsController = async (req, res) => {
  try {
    const { day } = req.query;

    const collections = await getCollections(req.staffId, day);

    return res.status(200).json({
      success: true,
      message: "Collections fetched successfully",
      data: collections,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to fetch collections",
    });
  }
};

// Record a collection payment
export const createCollectionPaymentController = async (req, res) => {
  try {
    const { loanId } = req.params;

    const payment = await recordCollectionPayment(
      loanId,
      req.body,
      req.staffId,
    );

    return res.status(201).json({
      success: true,
      message: "Payment recorded successfully",
      data: payment,
    });
  } catch (error) {
    console.log("error: ", error);
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to record payment",
    });
  }
};
