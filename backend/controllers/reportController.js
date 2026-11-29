import {
  getCollectionsReport,
  getNotPaidReport,
  getNewCustomersReport,
} from "../services/reportService.js";

// Get collections report (paid + pending installments)
export const getCollectionsReportController = async (req, res) => {
  try {
    const { from, to } = req.validatedQuery;

    const report = await getCollectionsReport(req.staffId, from, to);

    return res.status(200).json({
      success: true,
      message: "Collections report fetched successfully",
      data: report,
    });
  } catch (error) {
    console.log("error: ", error);
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to fetch collections report",
    });
  }
};

// Get not paid report (overdue installments in a date range)
export const getNotPaidReportController = async (req, res) => {
  try {
    const { from, to } = req.validatedQuery;

    const report = await getNotPaidReport(req.staffId, from, to);

    return res.status(200).json({
      success: true,
      message: "Not paid report fetched successfully",
      data: report,
    });
  } catch (error) {
    console.log("error: ", error);
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to fetch not paid report",
    });
  }
};

// Get new customers report
export const getNewCustomersReportController = async (req, res) => {
  try {
    const { from, to } = req.validatedQuery;

    const report = await getNewCustomersReport(req.staffId, from, to);

    return res.status(200).json({
      success: true,
      message: "New customers report fetched successfully",
      data: report,
    });
  } catch (error) {
    console.log("error: ", error);
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to fetch new customers report",
    });
  }
};
