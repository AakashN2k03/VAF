import {
  createLoan,
  findCustomerById,
  findActiveLoanByCustomerId,
  getLoansByStaffId,
} from "../repositories/loanRepository.js";

// Create a new loan
export const addLoan = async (loanData, userId, userRole) => {
  const {
    customerId,
    principalAmount,
    upfrontInterestAmount,
    durationWeeks,
    startDate,
  } = loanData;

  // 1. Validate customer
  const customer = await findCustomerById(Number(customerId));

  if (!customer || customer.isDeleted) {
    throw new Error("Customer not found");
  }

  // 2. Check ownership
  if (userRole !== "ADMIN" && customer.createdById !== userId) {
    throw new Error(
      "You are not authorized to create a loan for this customer",
    );
  }

  // 3. Check existing active loan
  const activeLoan = await findActiveLoanByCustomerId(customer.id);

  if (activeLoan) {
    throw new Error("Customer already has an active loan");
  }

  // 4. Validate principal
  const principal = Number(principalAmount);

  if (!Number.isFinite(principal) || principal <= 0) {
    throw new Error("Principal must be greater than zero");
  }

  // 5. Validate upfront interest
  const interest = Number(upfrontInterestAmount);

  if (!Number.isFinite(interest) || interest < 0 || interest > principal) {
    throw new Error("Invalid upfront interest amount");
  }

  // 6. Validate duration
  const weeks = Number(durationWeeks);

  if (!Number.isInteger(weeks) || weeks <= 0) {
    throw new Error("Duration must be a positive number of weeks");
  }

  // 7. Validate start date and collection day
  const start = new Date(`${startDate}T00:00:00.000Z`);

  if (Number.isNaN(start.getTime())) {
    throw new Error("Invalid start date");
  }

  const expectedDay = customer.collectionDay === "MONDAY" ? 1 : 3;

  if (start.getUTCDay() !== expectedDay) {
    throw new Error("Start date must match the customer's collection day");
  }

  // 8. Calculate loan amounts
  const disbursedAmount = Number((principal - interest).toFixed(2));
  const weeklyAmount = Number((principal / weeks).toFixed(2));

  // 9. Calculate end date
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + (weeks - 1) * 7);

  // 10. Create loan
  return await createLoan({
    principalAmount: principal,
    upfrontInterestAmount: interest,
    disbursedAmount,
    durationWeeks: weeks,
    weeklyAmount,
    startDate: start,
    endDate: end,
    customerId: customer.id,
    createdById: userId,
  });
};

// Get all loans for a particular staff member

// Get loans for a particular staff member with pagination and filters
export const getLoans = async (
  staffId,
  page = 1,
  limit = 10,
  search = "",
  status = "ALL",
) => {
  return await getLoansByStaffId(staffId, page, limit, search, status);
};
