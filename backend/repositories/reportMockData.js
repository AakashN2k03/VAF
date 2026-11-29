// DUMMY DATA for the reports - used until the database is connected.
// It is shaped exactly like the Prisma query in reportRepository.js returns
// (Loan -> customer -> guarantees, and Loan -> payments), so the service never knows the difference.
// Dates are generated relative to today, so the reports always have something to show.
import {
  addDays,
  latestWeekdayOnOrBefore,
  todayISO,
} from "../utils/dateUtils.js";

const WEEKLY_AMOUNT = 1000;
const PENALTY = 200; // paid after the due date
const GPAY_CHARGE = 50; // every GPay payment

// [serialNo, name, phone, guarantor name, relation, guarantor phone]
const PEOPLE = [
  ["VAF-001", "Ramesh K", "98401 11001", "Selvi R", "Wife", "98401 91001"],
  ["VAF-002", "Murugan S", "98401 11002", "Karthik S", "Brother", "98401 91002"],
  ["VAF-003", "Kavitha R", "98401 11003", "Raman P", "Husband", "98401 91003"],
  ["VAF-004", "Lakshmi S", "98401 11004", "Sundar M", "Neighbour", "98401 91004"],
  ["VAF-005", "Meena Kumari", "98401 11005", "Anand K", "Brother", "98401 91005"],
  ["VAF-006", "Murugan P", "98401 11006", "Devi P", "Wife", "98401 91006"],
  ["VAF-007", "Saranya R", "98401 11007", "Ravi G", "Father", "98401 91007"],
  ["VAF-008", "Dhanalakshmi", "98401 11008", "Gopal T", "Son", "98401 91008"],
  ["VAF-009", "Poongodi", "98401 11009", "Velu S", "Husband", "98401 91009"],
  ["VAF-010", "Arumugam K", "98401 11010", "Mani A", "Friend", "98401 91010"],
  ["VAF-011", "Revathi M", "98401 11011", "Bala M", "Brother", "98401 91011"],
  ["VAF-012", "Suresh B", "98401 11012", "Latha B", "Wife", "98401 91012"],
  ["VAF-013", "Anitha D", "98401 11013", "Prakash D", "Husband", "98401 91013"],
  ["VAF-014", "Karthikeyan N", "98401 11014", "Uma N", "Mother", "98401 91014"],
  ["VAF-015", "Janaki V", "98401 11015", "Hari V", "Husband", "98401 91015"],
  ["VAF-016", "Selvam T", "98401 11016", "Rani T", "Wife", "98401 91016"],
];

// weeks ago the loan's first installment fell (0 = latest Monday/Wednesday,
// -1 = first installment is next week, i.e. a brand new customer)
const START_WEEKS_AGO = [8, 7, 6, 5, 4, 3, 2, 8, 6, 5, 4, 3, 1, 0, -1, -1];

const asDate = (iso) => new Date(`${iso}T00:00:00.000Z`);

export const buildMockLoans = (today = todayISO()) => {
  const lastMonday = latestWeekdayOnOrBefore(today, 1);
  const lastWednesday = latestWeekdayOnOrBefore(today, 3);

  return PEOPLE.map(([serialNo, name, phone, gName, gRelation, gPhone], i) => {
    const collectionDay = i < 7 || i === 14 ? "MONDAY" : "WEDNESDAY";
    const anchor = collectionDay === "MONDAY" ? lastMonday : lastWednesday;
    const startDate = addDays(anchor, -7 * START_WEEKS_AGO[i]);
    const durationWeeks = 10;
    const joinedOn = addDays(startDate, -7);

    const payments = [];
    for (let n = 1; n <= durationWeeks; n++) {
      const dueDate = addDays(startDate, (n - 1) * 7);
      if (dueDate > today) break;

      const pattern = (i * 7 + n * 3) % 10;
      if (pattern <= 1) continue; // not paid

      const late = pattern === 2 || pattern === 3;
      const paymentDate = late ? addDays(dueDate, 2) : dueDate;
      if (paymentDate > today) continue; // late payer hasn't paid yet

      const paymentMode = (i + n) % 3 === 0 ? "GPAY" : "CASH";
      const penaltyAmount = paymentDate > dueDate ? PENALTY : 0;
      const gpayCharge = paymentMode === "GPAY" ? GPAY_CHARGE : 0;

      payments.push({
        installmentNo: n,
        installmentAmount: WEEKLY_AMOUNT,
        penaltyAmount,
        gpayCharge,
        amountPaid: WEEKLY_AMOUNT + penaltyAmount + gpayCharge,
        paymentDate: asDate(paymentDate),
        paymentMode,
      });
    }

    return {
      id: i + 1,
      loanNo: `LN-${String(i + 1).padStart(6, "0")}`,
      status: "ACTIVE",
      principalAmount: 10000,
      upfrontInterestAmount: 2000,
      disbursedAmount: 8000,
      weeklyAmount: WEEKLY_AMOUNT,
      durationWeeks,
      startDate: asDate(startDate),
      createdAt: asDate(joinedOn), // loan given a week before the first installment
      customer: {
        serialNo,
        name,
        phone,
        collectionDay,
        createdAt: asDate(joinedOn),
        guarantees: [{ name: gName, relation: gRelation, phone: gPhone }],
      },
      payments,
    };
  });
};
