import { fetchAllPaymentHistory } from "../services/paymentHistoryService.js";

// Validate YYYY-MM-DD and ensure it is a real calendar date
const isValidDate = (date) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const [year, month, day] = date.split("-").map(Number);

  const parsedDate = new Date(Date.UTC(year, month - 1, day));

  return (
    parsedDate.getUTCFullYear() === year &&
    parsedDate.getUTCMonth() === month - 1 &&
    parsedDate.getUTCDate() === day
  );
};

export const getAllPaymentHistory = async (req, res) => {
  try {
    // 1. Validate pagination
    const rawPage = req.query.page;
    const rawLimit = req.query.limit;

    const page = rawPage === undefined ? 1 : Number(rawPage);
    const limit = rawLimit === undefined ? 10 : Number(rawLimit);

    if (
      !Number.isSafeInteger(page) ||
      page < 1 ||
      !Number.isSafeInteger(limit) ||
      limit < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination values.",
      });
    }

    // Maximum page size is 50
    const validatedLimit = Math.min(50, limit);

    // 2. Read search and filters
    const search = String(req.query.search || "").trim();

    const paymentMode = String(req.query.paymentMode || "ALL").toUpperCase();

    const fromDate = String(req.query.fromDate || "");
    const toDate = String(req.query.toDate || "");

    // 3. Validate payment mode
    if (!["ALL", "CASH", "GPAY"].includes(paymentMode)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment mode.",
      });
    }

    // 4. Validate dates
    if (
      (fromDate && !isValidDate(fromDate)) ||
      (toDate && !isValidDate(toDate))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid date. Use a valid YYYY-MM-DD date.",
      });
    }

    // 5. Validate date range
    if (fromDate && toDate && fromDate > toDate) {
      return res.status(400).json({
        success: false,
        message: "From date cannot be after To date.",
      });
    }

    // 6. Fetch payment history
    const result = await fetchAllPaymentHistory({
      page,
      limit: validatedLimit,
      search,
      paymentMode,
      fromDate,
      toDate,
    });

    // 7. Send response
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
