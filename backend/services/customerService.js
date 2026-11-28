import {
  createCustomer,
  getCustomersByStaffId,
} from "../repositories/customerRepository.js";

export const addCustomer = async (customerData, userId) => {
  return await createCustomer(customerData, userId);
};

export const getCustomers = async (userId) => {
  return await getCustomersByStaffId(userId);
};
