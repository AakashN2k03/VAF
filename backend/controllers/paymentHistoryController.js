import { fetchAllPaymentHistory } from "../services/paymentHistoryService.js";

export const getAllPaymentHistory = async (req, res) => {
  try {
    // Pagination
    const page = Math.max(1, Number(req.query.page) || 1);

    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));

    // Search and filters
    const search = String(req.query.search || "");

    const paymentMode = String(req.query.paymentMode || "ALL").toUpperCase();

    const fromDate = String(req.query.fromDate || "");
    const toDate = String(req.query.toDate || "");

    // Validate payment mode
    if (!["ALL", "CASH", "GPAY"].includes(paymentMode)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment mode.",
      });
    }

    // Validate date format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

    if (
      (fromDate && !dateRegex.test(fromDate)) ||
      (toDate && !dateRegex.test(toDate))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid date format. Use YYYY-MM-DD.",
      });
    }

    if (fromDate && toDate && fromDate > toDate) {
      return res.status(400).json({
        success: false,
        message: "From date cannot be after To date.",
      });
    }

    const result = await fetchAllPaymentHistory({
      page,
      limit,
      search,
      paymentMode,
      fromDate,
      toDate,
    });

    return res.status(200).json({
      success: true,
      message: "Payment history fetched successfully",

      data: result.payments,

      pagination: {
        currentPage: result.currentPage,
        pageSize: result.pageSize,
        totalRecords: result.totalRecords,
        totalPages: result.totalPages,
      },

      summary: result.summary,
    });
  } catch (error) {
    console.error("Error fetching payment history:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch payment history",
    });
  }
};
