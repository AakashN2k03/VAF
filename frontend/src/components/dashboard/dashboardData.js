export const pendingCustomers = [
  { name: "Murugan S", id: "VAF-002", day: "Wednesday", status: "Unpaid" },
  { name: "Kavitha R", id: "VAF-003", day: "Monday", status: "Unpaid" },
  { name: "Meena Kumari", id: "VAF-005", day: "Monday", status: "Late" },
  { name: "Dhanalakshmi", id: "VAF-008", day: "Wednesday", status: "Unpaid" },
  { name: "Poongodi", id: "VAF-012", day: "Wednesday", status: "Late" },
  { name: "Arumugam K", id: "VAF-013", day: "Monday", status: "Unpaid" },
];

export const recentPayments = [
  {
    name: "Ramesh K",
    id: "VAF-001",
    date: "Today, 10:30 AM",
    amount: 1500,
    method: "Cash",
  },
  {
    name: "Lakshmi S",
    id: "VAF-004",
    date: "Today, 11:15 AM",
    amount: 1000,
    method: "UPI",
  },
  {
    name: "Murugan P",
    id: "VAF-006",
    date: "Today, 12:20 PM",
    amount: 800,
    method: "Cash",
  },
  {
    name: "Saranya R",
    id: "VAF-009",
    date: "Today, 02:00 PM",
    amount: 1800,
    method: "UPI",
  },
];

export const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
