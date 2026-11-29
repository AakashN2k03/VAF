import { getCollectionsByStaffAndDay } from "../repositories/collectionsRepository.js";

// Get collections for a particular staff member and collection day
export const getCollections = async (staffId, day) => {
  // 1. Validate collection day
  const validDays = ["MONDAY", "WEDNESDAY"];

  if (!validDays.includes(day)) {
    throw new Error("Invalid collection day");
  }

  // 2. Fetch collection records
  const loans = await getCollectionsByStaffAndDay(staffId, day);

  // 3. Calculate payment details for each loan
  const collections = loans.map((loan) => {
    // Calculate total amount paid
    const totalPaid = loan.payments.reduce(
      (total, payment) => total + Number(payment.amountPaid),
      0,
    );

    // Calculate remaining loan balance
    const remainingBalance =
      Number(loan.weeklyAmount) * loan.durationWeeks - totalPaid;

    return {
      loanId: loan.id,
      loanNo: loan.loanNo,

      customer: loan.customer,

      weeklyAmount: Number(loan.weeklyAmount),
      durationWeeks: loan.durationWeeks,

      startDate: loan.startDate,
      endDate: loan.endDate,

      totalPaid: Number(totalPaid.toFixed(2)),
      remainingBalance: Number(remainingBalance.toFixed(2)),
    };
  });

  // 4. Return collection records
  return collections;
};
