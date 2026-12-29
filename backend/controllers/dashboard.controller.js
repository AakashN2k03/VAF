import {
  fetchDashboardKpis,
  fetchRecentPayments,
  fetchPendingCustomers,
  fetchCollectionOverview,
  fetchWeeklyCollectionTrends,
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
// Get pending customers for Dashboard preview
export const getPendingCustomers = async (req, res) => {
  try {
    const [overdueResult, upcomingResult] = await Promise.all([
      fetchPendingCustomers({
        type: "overdue",
        page: 1,
        limit: 5,
      }),
      fetchPendingCustomers({
        type: "upcoming",
        page: 1,
        limit: 5,
      }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Pending customers fetched successfully",
      data: {
        overdue: overdueResult.customers,
        currentUpcoming: upcomingResult.customers,
      },
    });
  } catch (error) {
    console.error("Get Pending Customers Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch pending customers",
    });
  }
};

// Get paginated pending customers for Modal
export const getPendingCustomerList = async (req, res) => {
  try {
    const type = req.query.type;
    const search = req.query.search || "";

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      50,
      Math.max(1, parseInt(req.query.limit, 10) || 10),
    );

    if (!["overdue", "upcoming"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid pending customer type",
      });
    }

    const result = await fetchPendingCustomers({
      type,
      page,
      limit,
      search,
    });

    return res.status(200).json({
      success: true,
      message: "Pending customers fetched successfully",
      data: result,
    });
  } catch (error) {
    console.error("Get Pending Customer List Error:", error);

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

// ==========================================
// WEEKLY COLLECTION TRENDS
// ==========================================

export const getWeeklyCollectionTrends = async (req, res) => {
  try {
    const weeklyTrends = await fetchWeeklyCollectionTrends();

    return res.status(200).json({
      success: true,
      message: "Weekly collection trends fetched successfully",
      data: weeklyTrends,
    });
  } catch (error) {
    console.error("Get Weekly Collection Trends Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch weekly collection trends",
    });
  }
};
