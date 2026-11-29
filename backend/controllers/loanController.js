import { addLoan, getLoans } from "../services/loanService.js";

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
    const loans = await getLoans(req.staffId);

    return res.status(200).json({
      success: true,
      message: "Loans fetched successfully",
      data: loans,
    });
  } catch (error) {
    console.log("error: ", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch loans",
    });
  }
};
