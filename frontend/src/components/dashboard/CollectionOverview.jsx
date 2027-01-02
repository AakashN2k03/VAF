import { useEffect, useState } from "react";
import api from "../../services/api";
import { Users, TrendingUp } from "lucide-react";

function CollectionOverview() {
  const [collectionData, setCollectionData] = useState({
    monday: null,
    wednesday: null,
    latePaymentsReceived: null,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCollectionOverview = async () => {
      try {
        const response = await api.get("/api/dashboard/collection-overview");

        if (response.data.success) {
          setCollectionData(response.data.data);
        }
      } catch (error) {
        console.error("Collection Overview Error:", error);
        setError("Failed to load collection overview");
      } finally {
        setLoading(false);
      }
    };

    fetchCollectionOverview();
  }, []);

  // ==========================================
  // FORMAT HELPERS
  // ==========================================

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount || 0));
  };

  const formatDate = (date) => {
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // ==========================================
  // COLLECTION DAY
  // ==========================================

  const renderCollectionDay = (day, title) => {
    const percentage = Math.min(
      100,
      Math.max(0, Number(day.collectionPercentage || 0)),
    );

    return (
      <div className="mb-7 last:mb-0">
        <div className="flex justify-between items-start gap-3 mb-3">
          <div>
            <h4 className="font-semibold text-sm text-slate-800">{title}</h4>

            <p className="text-xs text-slate-400 mt-1">
              {formatDate(day.date)}
            </p>
          </div>

          <span className="text-sm font-semibold text-slate-700">
            {percentage.toFixed(2)}%
          </span>
        </div>

        <div className="flex justify-between items-center text-xs mb-2">
          <span className="text-slate-500">
            {day.paidCustomers} of {day.totalCustomers} customers paid
          </span>

          <span className="text-slate-500">{day.pendingCustomers} pending</span>
        </div>

        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#0D998B] rounded-full transition-all duration-500"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="mt-3 flex justify-between items-center">
          <span className="text-xs text-slate-400">Collected</span>

          <span className="text-sm font-semibold text-slate-800">
            {formatCurrency(day.totalCollected)}
            <span className="text-slate-400 font-normal">
              {" "}
              / {formatCurrency(day.totalExpected)}
            </span>
          </span>
        </div>
      </div>
    );
  };

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h3 className="font-semibold text-lg mb-6">Collection Overview</h3>

        <p className="text-sm text-slate-400">Loading collection overview...</p>
      </div>
    );
  }

  // ==========================================
  // ERROR STATE
  // ==========================================

  if (error) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h3 className="font-semibold text-lg mb-6">Collection Overview</h3>

        <p className="text-sm text-red-500">{error}</p>
      </div>
    );
  }

  const latePayments = collectionData.latePaymentsReceived || {
    totalLateAmount: 0,
    lateCustomers: 0,
  };

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6">
      <h3 className="font-semibold text-lg text-slate-800 mb-6">
        Collection Overview
      </h3>

      {/* Monday Collection */}
      {collectionData.monday &&
        renderCollectionDay(collectionData.monday, "Monday Collection")}

      {/* Wednesday Collection */}
      {collectionData.wednesday &&
        renderCollectionDay(collectionData.wednesday, "Wednesday Collection")}

      {/* Late Payments Received */}
      {/* <div className="border-t border-slate-100 pt-5 mt-2">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-2 bg-amber-50 rounded-lg">
            <TrendingUp size={17} className="text-amber-600" />
          </div>

          <div>
            <h4 className="font-semibold text-sm text-slate-800">
              Late Payments Received
            </h4>

            <p className="text-xs text-slate-400">
              Recoveries received this week
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-50 rounded-xl p-4">
            <div className="flex items-center gap-2 text-slate-400 mb-2">
              <TrendingUp size={14} />
              <span className="text-xs">Amount recovered</span>
            </div>

            <p className="text-lg font-bold text-slate-800">
              {formatCurrency(latePayments.totalLateAmount)}
            </p>
          </div>

          <div className="bg-slate-50 rounded-xl p-4">
            <div className="flex items-center gap-2 text-slate-400 mb-2">
              <Users size={14} />
              <span className="text-xs">Customers</span>
            </div>

            <p className="text-lg font-bold text-slate-800">
              {latePayments.lateCustomers}
            </p>
          </div>
        </div>
      </div> */}
    </div>
  );
}

export default CollectionOverview;
