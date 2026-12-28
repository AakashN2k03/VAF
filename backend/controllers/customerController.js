import {
  addCustomer,
  getCustomers,
  updateCustomer,
  deleteCustomer,
} from "../services/customerService.js";

// POST - Create customer
export const createCustomer = async (req, res) => {
  try {
    const customer = await addCustomer(req.body, req.staffId);

    return res.status(201).json({
      success: true,
      message: "Customer created successfully",
      data: customer,
    });
  } catch (error) {
    console.log("creation error: ", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create customer",
    });
  }
};

// GET - Fetch logged-in staff's customers with pagination

export const fetchCustomers = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);

    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));

    // Get search text from query parameters
    const search = String(req.query.search || "").trim();

    const result = await getCustomers(req.staffId, page, limit, search);

    res.status(200).json({
      success: true,
      message: "Customers fetched successfully.",
      data: result.customers,
      pagination: {
        currentPage: result.currentPage,
        pageSize: result.pageSize,
        totalRecords: result.totalRecords,
        totalPages: result.totalPages,
      },
    });
  } catch (error) {
    console.error("Fetch customers error:", error);

    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch customers.",
    });
  }
};

// PUT - Update customer
export const editCustomer = async (req, res) => {
  try {
    const customerId = Number(req.params.id);

    const customer = await updateCustomer(customerId, req.body, req.staffId);

    return res.status(200).json({
      success: true,
      message: "Customer updated successfully",
      data: customer,
    });
  } catch (error) {
    console.log("update error: ", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update customer",
    });
  }
};

// DELETE - Soft delete customer
export const removeCustomer = async (req, res) => {
  try {
    const customerId = Number(req.params.id);

    if (!Number.isInteger(customerId) || customerId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

    const customer = await deleteCustomer(customerId, req.staffId);

    return res.status(200).json({
      success: true,
      message: "Customer deleted successfully.",
      data: customer,
    });
  } catch (error) {
    console.log("Delete customer error:", error);

    if (error.message === "Customer not found or already deleted.") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to delete customer.",
    });
  }
};
