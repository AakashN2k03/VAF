// Charges used in the reports. Change the amounts here if the business rule changes.
// They are NOT stored in the LoanPayment table - the reports work them out from the
// due date (late or not) and the payment mode (GPay or not).
export const PENALTY_PER_LATE_WEEK = 200; // each weekly instalment paid after its due date
export const GPAY_CHARGE = 50; // each payment made by GPay
