import { useEffect, useState } from "react";
import { DollarSign, CreditCard, Wallet, Users } from "lucide-react";
import { formatCurrency } from "./dashboardData";
import api from "../../services/api";

function SummaryCards() {
  // Store dashboard KPI values
  const [stats, setStats] = useState({
    totalCollectedToday: 0,
    totalDisbursedToday: 0,
    pendingCollections: 0,
    activeLoans: 0,
  });

  const [loading, setLoading] = useState(true);

  // Fetch KPI data when the component loads
  useEffect(() => {
    const fetchDashboardKpis = async () => {
      try {
        const response = await api.get("/api/dashboard/kpis");

        if (response.data.success) {
          setStats(response.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard KPIs:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardKpis();
  }, []);

  // Dashboard KPI card configuration
  const cards = [
    {
      title: "Total Collected Today",
      value: formatCurrency(Number(stats.totalCollectedToday)),
      description: "Today's collections",
      icon: DollarSign,
    },
    {
      title: "Total Disbursed Today",
      value: formatCurrency(Number(stats.totalDisbursedToday)),
      description: "Today's loan disbursements",
      icon: CreditCard,
    },
    {
      title: "Pending Collections",
      value: formatCurrency(Number(stats.pendingCollections)),
      description: "Total outstanding amount",
      icon: Wallet,
    },
    {
      title: "Active Loans",
      value: stats.activeLoans,
      description: "Currently active loans",
      icon: Users,
    },
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.title}
            className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-sm transition"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">{card.title}</p>

              <Icon size={20} className="text-[#0D7C72]" />
            </div>

            <h3 className="text-2xl font-semibold text-[#10182D] mt-3">
              {loading ? "Loading..." : card.value}
            </h3>

            <p className="text-xs text-slate-400 mt-2">{card.description}</p>
          </div>
        );
      })}
    </section>
  );
}

export default SummaryCards;
