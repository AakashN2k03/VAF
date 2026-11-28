import { createCustomer } from "../repositories/customerRepository.js";

export const addCustomer = async (customerData, userId) => {
  return await createCustomer(customerData, userId);
};
