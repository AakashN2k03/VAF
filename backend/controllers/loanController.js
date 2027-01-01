import {
  addLoan,
  getLoans,
  stopLoanForStaff,
} from "../services/loanService.js";

// Create loan controller
export const createLoanController = async (req, res) => {
  try {
    const newLoan = await addLoan(req.body, req.staffId);

    return res.status(201).json({
      success: true,
      message: "Loan created successfully",
      data: newLoan,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all loans for the logged-in staff member

export const getLoansController = async (req, res) => {
  try {
    // Read query parameters
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const search = String(req.query.search || "").trim();
    const status = String(req.query.status || "ALL").toUpperCase();

    // Validate pagination
    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
      });
    }

    // Validate loan status
    const allowedStatuses = ["ALL", "ACTIVE", "COMPLETED", "CANCELLED"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid loan status",
      });
    }

    const loans = await getLoans(req.staffId, page, limit, search, status);

    return res.status(200).json({
      success: true,
      message: "Loans fetched successfully",
      data: loans.loans,
      pagination: loans.pagination,
      summary: loans.summary,
    });
  } catch (error) {
    console.error("Error fetching loans:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch loans",
    });
  }
};

// Stop an active loan
export const stopLoanController = async (req, res) => {
  try {
    const loan = await stopLoanForStaff(
      req.params.id,
      req.body.reason,
      req.staffId,
    );

    return res.status(200).json({
      success: true,
      message: "Loan stopped successfully",
      data: loan,
    });
  } catch (error) {
    const statusCode =
      error.message === "Loan not found"
        ? 404
        : error.message === "Only active loans can be stopped"
          ? 409
          : 400;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to stop loan",
    });
  }
};
