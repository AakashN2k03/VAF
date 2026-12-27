import { fetchDashboardKpis } from "../services/dashboard.service.js";

export const getDashboardKpis = async (req, res) => {
  try {
    const kpis = await fetchDashboardKpis();

    return res.status(200).json({
      success: true,
      message: "Dashboard KPIs fetched successfully",
      data: kpis,
    });
  } catch (error) {
    console.error("Dashboard KPI Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard KPIs",
    });
  }
};
