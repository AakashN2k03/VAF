import { getAllPaymentHistory } from "../repositories/paymentHistory.js";

export const fetchAllPaymentHistory = async ({
  page,
  limit,
  search,
  paymentMode,
  fromDate,
  toDate,
}) => {
  const result = await getAllPaymentHistory({
    page,
    limit,
    search,
    paymentMode,
    fromDate,
    toDate,
  });

  return result;
};
