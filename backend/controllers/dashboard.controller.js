import {
  fetchDashboardKpis,
  fetchRecentPayments,
  fetchPendingCustomers,
  fetchCollectionOverview,
} from "../services/dashboard.service.js";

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

// Get recent payment transactions
export const getRecentPayments = async (req, res) => {
  try {
    const payments = await fetchRecentPayments();

    return res.status(200).json({
      success: true,
      message: "Recent payments fetched successfully",
      data: payments,
    });
  } catch (error) {
    console.error("Recent Payments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch recent payments",
    });
  }
};

// Get pending customers
export const getPendingCustomers = async (req, res) => {
  try {
    const pendingCustomers = await fetchPendingCustomers();

    return res.status(200).json({
      success: true,
      message: "Pending customers fetched successfully",
      data: pendingCustomers,
    });
  } catch (error) {
    console.error("Get Pending Customers Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch pending customers",
    });
  }
};

// ==========================================
// COLLECTION OVERVIEW
// ==========================================

export const getCollectionOverview = async (req, res) => {
  try {
    const collectionOverview = await fetchCollectionOverview();

    return res.status(200).json({
      success: true,
      message: "Collection overview fetched successfully",
      data: collectionOverview,
    });
  } catch (error) {
    console.error("Get Collection Overview Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch collection overview",
    });
  }
};
