import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Wallet,
  DollarSign,
  ChartLine,
  Settings,
  Plus,
  Search,
  Bell,
  CreditCard,
  Menu,
  X,
  ArrowUpRight,
} from "lucide-react";

import Customers from "../customers/Customers.jsx";
import Collections from "../collections/Collections.jsx";
import Loans from "../loans/Loans.jsx";
import Reports from "../reports/Reports.jsx";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Customers", icon: Users },
  { name: "Loans", icon: Wallet },
  { name: "Collections", icon: DollarSign },
  { name: "Reports", icon: ChartLine },
  { name: "Settings", icon: Settings },
];

const pendingCustomers = [
  { name: "Murugan S", id: "VAF-002", day: "Wednesday", status: "Unpaid" },
  { name: "Kavitha R", id: "VAF-003", day: "Monday", status: "Unpaid" },
  { name: "Meena Kumari", id: "VAF-005", day: "Monday", status: "Late" },
  { name: "Dhanalakshmi", id: "VAF-008", day: "Wednesday", status: "Unpaid" },
  { name: "Poongodi", id: "VAF-012", day: "Wednesday", status: "Late" },
  { name: "Arumugam K", id: "VAF-013", day: "Monday", status: "Unpaid" },
];

const recentPayments = [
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

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

function Dashboard() {
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const filteredCustomers = pendingCustomers.filter((customer) =>
    `${customer.name} ${customer.id}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const handleAction = (action) => {
    alert(`${action} feature will be implemented next.`);
  };

  const stats = [
    {
      title: "Total Collected Today",
      value: formatCurrency(5100),
      description: "5 payments",
      icon: DollarSign,
    },
    {
      title: "Total Disbursed Today",
      value: formatCurrency(24000),
      description: "3 new loans · ₹8,000 each",
      icon: CreditCard,
    },
    {
      title: "Pending Collections",
      value: formatCurrency(7000),
      description: "7 customers",
      icon: Wallet,
    },
    {
      title: "Active Loans",
      value: "14",
      description: "in this sample",
      icon: Users,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F3F5F8] text-[#102A35] flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 w-[270px] h-screen bg-white border-r border-slate-200 flex flex-col transition-transform duration-300
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      >
        {/* Logo */}
        <div className="h-[80px] px-7 flex items-center justify-between border-b border-slate-100">
          <div>
            <h1 className="text-xl font-semibold text-[#102A35]">
              Vidhya Arun
            </h1>
            <p className="text-[#0D7C72] tracking-[0.2em] text-sm mt-0.5">
              FINANCE
            </p>
          </div>

          <button className="md:hidden" onClick={() => setSidebarOpen(false)}>
            <X size={22} />
          </button>
        </div>

        {/* Menu */}
        <nav className="flex-1 px-3 py-7 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.name;

            return (
              <button
                key={item.name}
                onClick={() => {
                  setActiveMenu(item.name);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-left transition
                  ${
                    isActive
                      ? "bg-[#EAF8F5] text-[#08796F] font-semibold"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
              >
                <Icon size={21} strokeWidth={1.9} />
                <span className="text-sm">{item.name}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Profile */}
        <div className="border-t border-slate-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#10182D] text-white flex items-center justify-center font-medium">
              A
            </div>

            <div>
              <p className="font-semibold text-sm">Arun</p>
              <p className="text-xs text-slate-400 mt-0.5">Owner</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        {/* Top Header */}
        <header className="h-[80px] bg-white border-b border-slate-200 px-5 md:px-9 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              className="md:hidden text-slate-600"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={23} />
            </button>

            <div>
              <h2 className="text-xl font-semibold mt-0.5">{activeMenu}</h2>
            </div>
          </div>

          <div className="flex items-center gap-4 md:gap-6">
            {/* Search - Hidden on Customers page */}
            {activeMenu !== "Customers" && (
              <div className="hidden sm:flex items-center gap-2 border border-slate-300 rounded-xl px-3.5 h-12 w-48 md:w-60">
                <Search size={19} className="text-slate-400" />

                <input
                  type="text"
                  placeholder="Find a customer"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full outline-none text-sm bg-transparent placeholder:text-slate-400"
                />
              </div>
            )}

            {/* Notifications */}
            <button
              className="relative text-slate-700"
              onClick={() => alert("No new notifications.")}
              aria-label="Notifications"
            >
              <Bell size={23} />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white" />
            </button>

            {/* Profile */}
            <button
              className="w-11 h-11 rounded-full bg-[#10182D] text-white flex items-center justify-center font-medium"
              onClick={() => alert("Owner profile")}
            >
              A
            </button>
          </div>
        </header>

        {/* Main Body */}
        <div className="p-5 md:p-9 space-y-7">
          {activeMenu === "Customers" ? (
            /* Customers Page */
            <Customers
              onAddCustomer={() => handleAction("Add Customer")}
              onEdit={(customer) =>
                handleAction(`Edit Customer: ${customer.name}`)
              }
            />
          ) : activeMenu === "Dashboard" ? (
            /* Dashboard Page */
            <>
              {/* Quick Actions */}
              <section className="flex flex-wrap gap-3">
                <button
                  onClick={() => handleAction("Add Customer")}
                  className="flex items-center gap-2 bg-[#0D7C72] hover:bg-[#09665E] text-white px-5 py-3.5 rounded-xl text-sm font-semibold transition"
                >
                  <Plus size={19} />
                  Add Customer
                </button>

                <button
                  onClick={() => handleAction("Create Loan")}
                  className="flex items-center gap-2 bg-white border border-slate-300 hover:bg-slate-50 px-5 py-3.5 rounded-xl text-sm font-semibold transition"
                >
                  <CreditCard size={19} />
                  Create Loan
                </button>

                <button
                  onClick={() => handleAction("Collect Payment")}
                  className="flex items-center gap-2 bg-white border border-slate-300 hover:bg-slate-50 px-5 py-3.5 rounded-xl text-sm font-semibold transition"
                >
                  <DollarSign size={19} />
                  Collect Payment
                </button>
              </section>

              {/* Summary Cards */}
              <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.title}
                      className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-sm transition"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">{stat.title}</p>
                        <Icon size={20} className="text-[#0D7C72]" />
                      </div>

                      <h3 className="text-2xl font-semibold text-[#10182D] mt-3">
                        {stat.value}
                      </h3>

                      <p className="text-xs text-slate-400 mt-2">
                        {stat.description}
                      </p>
                    </div>
                  );
                })}
              </section>

              {/* Collection Progress and Pending Customers */}
              <section className="grid grid-cols-1 xl:grid-cols-[1.8fr_0.9fr] gap-5">
                {/* Collection Progress */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6">
                  <h3 className="font-semibold text-lg mb-6">
                    Monday vs Wednesday collection
                  </h3>

                  {/* Monday */}
                  <div className="mb-7">
                    <div className="flex flex-wrap justify-between gap-2 text-sm mb-2">
                      <span>Monday · 2 of 6 paid</span>
                      <span className="font-semibold">₹2,000 of ₹6,000</span>
                    </div>

                    <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="w-1/3 h-full bg-[#0D998B] rounded-full" />
                    </div>
                  </div>

                  {/* Wednesday */}
                  <div>
                    <div className="flex flex-wrap justify-between gap-2 text-sm mb-2">
                      <span>Wednesday · 5 of 8 paid</span>
                      <span className="font-semibold">₹5,000 of ₹8,000</span>
                    </div>

                    <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="w-[62.5%] h-full bg-[#0D998B] rounded-full" />
                    </div>
                  </div>

                  {/* Weekly Chart Placeholder */}
                  <div className="mt-20">
                    <div className="grid grid-cols-7 gap-2 text-center text-xs text-slate-400">
                      {["W1", "W2", "W3", "W4", "W5", "W6", "W7"].map(
                        (week) => (
                          <span key={week}>{week}</span>
                        ),
                      )}
                    </div>

                    <p className="text-xs text-slate-400 mt-3">
                      Weekly collection progress (%)
                    </p>
                  </div>
                </div>

                {/* Pending Customers */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="font-semibold text-lg">Pending customers</h3>
                    <span className="text-xs text-slate-400">
                      {filteredCustomers.length} records
                    </span>
                  </div>

                  <div className="space-y-5">
                    {filteredCustomers.map((customer) => (
                      <div
                        key={customer.id}
                        className="flex justify-between items-center gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">
                            {customer.name}
                          </p>

                          <p className="text-xs text-slate-400 mt-0.5">
                            {customer.id} · {customer.day}
                          </p>
                        </div>

                        <span
                          className={`text-xs px-3 py-1.5 rounded-full shrink-0
                            ${
                              customer.status === "Late"
                                ? "bg-red-50 text-red-600"
                                : "bg-amber-50 text-amber-700"
                            }`}
                        >
                          {customer.status}
                        </span>
                      </div>
                    ))}

                    {filteredCustomers.length === 0 && (
                      <p className="text-sm text-slate-400 text-center py-8">
                        No matching customers found.
                      </p>
                    )}
                  </div>
                </div>
              </section>

              {/* Recent Payments */}
              <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <div className="p-6 flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold text-lg">Recent payments</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Latest payment transactions
                    </p>
                  </div>

                  <button
                    onClick={() => setActiveMenu("Collections")}
                    className="text-sm text-[#0D7C72] font-semibold flex items-center gap-1"
                  >
                    View all <ArrowUpRight size={16} />
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left min-w-[600px]">
                    <thead className="bg-slate-50 text-xs text-slate-500">
                      <tr>
                        <th className="px-6 py-4 font-medium">Customer</th>
                        <th className="px-6 py-4 font-medium">Customer ID</th>
                        <th className="px-6 py-4 font-medium">Date</th>
                        <th className="px-6 py-4 font-medium">Method</th>
                        <th className="px-6 py-4 font-medium text-right">
                          Amount
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {recentPayments.map((payment) => (
                        <tr key={payment.id} className="text-sm">
                          <td className="px-6 py-4 font-medium">
                            {payment.name}
                          </td>

                          <td className="px-6 py-4 text-slate-500">
                            {payment.id}
                          </td>

                          <td className="px-6 py-4 text-slate-500">
                            {payment.date}
                          </td>

                          <td className="px-6 py-4">
                            <span className="bg-slate-100 px-3 py-1 rounded-full text-xs">
                              {payment.method}
                            </span>
                          </td>

                          <td className="px-6 py-4 text-right font-semibold">
                            {formatCurrency(payment.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ) : activeMenu === "Loans" ? (
            <Loans />
          ) : activeMenu === "Collections" ? (
            <Collections />
          ) : activeMenu === "Reports" ? (
            <Reports />
          ) : (
            /* Other Pages - Temporary Placeholder */
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
              <h3 className="text-lg font-semibold text-[#10182D]">
                {activeMenu}
              </h3>
              <p className="text-sm text-slate-400 mt-2">
                This section will be implemented next.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
