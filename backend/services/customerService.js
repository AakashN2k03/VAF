import {
  createCustomer,
  getCustomersByStaffId,
  updateCustomerById,
  softDeleteCustomerById,
} from "../repositories/customerRepository.js";

export const addCustomer = async (customerData, userId) => {
  return await createCustomer(customerData, userId);
};

// Get customers with server-side pagination

export const getCustomers = async (userId, page, limit, search) => {
  return await getCustomersByStaffId(userId, page, limit, search);
};

export const updateCustomer = async (customerId, customerData, userId) => {
  return await updateCustomerById(customerId, customerData, userId);
};

// Delete customer (Soft Delete)
export const deleteCustomer = async (customerId, userId) => {
  return await softDeleteCustomerById(customerId, userId);
};
