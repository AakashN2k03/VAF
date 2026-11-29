import { addCustomer, getCustomers } from "../services/customerService.js";

// POST - Create customer
export const createCustomer = async (req, res) => {
  try {
    const customer = await addCustomer(req.body, req.staffId);

    res.status(201).json({
      success: true,
      message: "Customer created successfully",
      data: customer,
    });
  } catch (error) {
    console.log("creation error: ", error);

    res.status(500).json({
      success: false,
      message: "Unable to create customer",
    });
  }
};

// GET - Fetch logged-in staff's customers
export const fetchCustomers = async (req, res) => {
  try {
    const customers = await getCustomers(req.staffId);

    res.status(200).json({
      success: true,
      message: "Customers fetched successfully",
      count: customers.length,
      data: customers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch customers",
    });
  }
};
