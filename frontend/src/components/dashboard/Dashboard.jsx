import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  Wallet,
  DollarSign,
  ReceiptText,
  Search,
  Menu,
  X,
  LogOut,
  Database,
} from "lucide-react";

import Customers from "../customers/Customers.jsx";
import Collections from "../collections/Collections.jsx";
import Loans from "../loans/Loans.jsx";
import PaymentHistory from "../paymentHistory/PaymentHistory.jsx";
import BackupRecovery from "../backup/BackupRecovery.jsx";
import DashboardOverview from "./DashboardOverview.jsx";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Customers", icon: Users },
  { name: "Loans", icon: Wallet },
  { name: "Collections", icon: DollarSign },
  { name: "Payment History", icon: ReceiptText },
  { name: "Backup & Recovery", icon: Database },
];

function Dashboard({ onLogout, loggedInUser }) {
  // Get logged-in user details
  const userName = loggedInUser?.name?.trim() || "User";
  const userInitial = userName.charAt(0).toUpperCase();

  // Restore the previously selected page
  const [activeMenu, setActiveMenu] = useState(() => {
    const savedMenu = localStorage.getItem("activeMenu");

    const isValidMenu = menuItems.some((item) => item.name === savedMenu);

    return isValidMenu ? savedMenu : "Dashboard";
  });

  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Save selected page whenever it changes
  useEffect(() => {
    localStorage.setItem("activeMenu", activeMenu);
  }, [activeMenu]);

  const handleAction = (action) => {
    alert(`${action} feature will be implemented next.`);
  };

  const renderPage = () => {
    switch (activeMenu) {
      case "Dashboard":
        return (
          <DashboardOverview
            search={search}
            onAction={handleAction}
            onViewAll={() => setActiveMenu("Payment History")}
          />
        );

      case "Customers":
        return (
          <Customers
            onAddCustomer={() => handleAction("Add Customer")}
            onEdit={(customer) =>
              handleAction(`Edit Customer: ${customer.name}`)
            }
          />
        );

      case "Loans":
        return <Loans />;

      case "Collections":
        return <Collections />;

      case "Payment History":
        return <PaymentHistory />;

      case "Backup & Recovery":
        return <BackupRecovery />;

      default:
        return (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
            <h3 className="text-lg font-semibold text-[#10182D]">
              {activeMenu}
            </h3>

            <p className="text-sm text-slate-400 mt-2">
              This section will be implemented next.
            </p>
          </div>
        );
    }
  };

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
        ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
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

          <button
            className="md:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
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
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-[#10182D] text-white flex items-center justify-center font-medium uppercase">
              {userInitial}
            </div>

            <div className="min-w-0">
              <p className="font-semibold text-sm truncate">{userName}</p>
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition"
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>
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
              aria-label="Open sidebar"
            >
              <Menu size={23} />
            </button>

            <h2 className="text-xl font-semibold mt-0.5">{activeMenu}</h2>
          </div>

          <div className="flex items-center gap-4 md:gap-6">
            {/* Profile */}
            <button
              className="w-11 h-11 rounded-full bg-[#10182D] text-white flex items-center justify-center font-medium uppercase"
              onClick={() => alert(`${userName} profile`)}
              aria-label={`${userName} profile`}
              title={userName}
            >
              {userInitial}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-5 md:p-9 space-y-7">{renderPage()}</div>
      </main>
    </div>
  );
}

export default Dashboard;
