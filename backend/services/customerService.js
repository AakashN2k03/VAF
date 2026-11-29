import {
  createCustomer,
  getCustomersByStaffId,
  updateCustomerById,
} from "../repositories/customerRepository.js";

export const addCustomer = async (customerData, userId) => {
  return await createCustomer(customerData, userId);
};

export const getCustomers = async (userId) => {
  return await getCustomersByStaffId(userId);
};

export const updateCustomer = async (customerId, customerData, userId) => {
  return await updateCustomerById(customerId, customerData, userId);
};
