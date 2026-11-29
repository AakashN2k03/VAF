import { addLoan } from "../services/loanService.js";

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
