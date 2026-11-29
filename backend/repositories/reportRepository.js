import prisma from "../config/prisma.js";
import { buildMockLoans } from "./reportMockData.js";

/*
  DATABASE NOTE (to do when you connect the database)
  The report needs 4 extra columns on the LoanPayment model, because the current
  table only stores amountPaid / paymentDate / paymentMode:

    installmentNo     Int       -- which week this payment is for (1..durationWeeks)
    installmentAmount Decimal   -- the weekly amount that was paid
    penaltyAmount     Decimal   @default(0)  -- late penalty added on this payment
    gpayCharge        Decimal   @default(0)  -- extra charge when paid by GPay

  After adding them (and running the migration), set REPORTS_USE_MOCK=false in .env.
*/

// Dummy data is used unless REPORTS_USE_MOCK=false.
// (Read inside the function: dotenv has not loaded yet when this file is first imported.)
const useMockData = () => process.env.REPORTS_USE_MOCK !== "false";

// Get every loan (with its customer, reference person and payments) that the reports work from.
// Cancelled loans and deleted customers are left out. The service decides which
// dates / customers to show, so this one query feeds all three reports.
export const getLoansForReports = async (staffId) => {
  if (useMockData()) {
    return buildMockLoans();
  }

  return await prisma.loan.findMany({
    where: {
      createdById: staffId,
      status: { not: "CANCELLED" },
      customer: { isDeleted: false },
    },

    select: {
      id: true,
      loanNo: true,
      status: true,
      principalAmount: true,
      upfrontInterestAmount: true,
      disbursedAmount: true,
      weeklyAmount: true,
      durationWeeks: true,
      startDate: true,
      createdAt: true,

      customer: {
        select: {
          serialNo: true,
          name: true,
          phone: true,
          collectionDay: true,
          createdAt: true,

          // reference person (first one added)
          guarantees: {
            select: { name: true, relation: true, phone: true },
            orderBy: { id: "asc" },
            take: 1,
          },
        },
      },

      payments: {
        select: {
          installmentNo: true,
          installmentAmount: true,
          penaltyAmount: true,
          gpayCharge: true,
          amountPaid: true,
          paymentDate: true,
          paymentMode: true,
        },
        orderBy: { installmentNo: "asc" },
      },
    },

    orderBy: { startDate: "asc" },
  });
};
