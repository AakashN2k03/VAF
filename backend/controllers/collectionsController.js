import {
  getCollections,
  recordCollectionPayment,
} from "../services/collectionsService.js";

// Get collections

export const getCollectionsController = async (req, res) => {
  try {
    const { day, search = "", status = "ALL" } = req.query;

    const page = req.query.page === undefined ? 1 : Number(req.query.page);

    const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);

    // Validate pagination.
    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
      });
    }

    // Validate search.
    if (typeof search !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid search parameter",
      });
    }

    // Validate status.
    const validStatuses = ["ALL", "PREPAID", "PAID", "UNPAID"];

    const normalizedStatus = String(status).toUpperCase();

    if (!validStatuses.includes(normalizedStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid collection status filter",
      });
    }

    const result = await getCollections(
      req.staffId,
      day,
      page,
      limit,
      search.trim(),
      normalizedStatus,
    );

    return res.status(200).json({
      success: true,
      message: "Collections fetched successfully",
      data: result.collections,
      pagination: result.pagination,
      summary: result.summary,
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
