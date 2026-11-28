import { addCustomer } from "../services/customerService.js";

export const createCustomer = async (req, res) => {
  try {
    const customer = await addCustomer(req.body, req.staffId);

    res.status(201).json({
      success: true,
      message: "Customer created successfully",
      data: customer,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
