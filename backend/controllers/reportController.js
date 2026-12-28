import { buildReport, fetchCustomerOptions } from "../services/reportService.js";

// Get one report (type, dates and collection day come from the dropdowns)
export const getReportController = async (req, res) => {
  try {
    const report = await buildReport(req.validatedQuery);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Report fetched successfully",
      data: report,
    });
  } catch (error) {
    console.error("Report Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch report",
    });
  }
};

// Get customers for the Customer statement dropdown
export const getReportCustomersController = async (req, res) => {
  try {
    const customers = await fetchCustomerOptions();

    return res.status(200).json({
      success: true,
      message: "Customers fetched successfully",
      data: customers,
    });
  } catch (error) {
    console.error("Report Customers Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch customers",
    });
  }
};
