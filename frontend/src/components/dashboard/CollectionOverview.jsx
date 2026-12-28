import { useEffect, useState } from "react";
import api from "../../services/api";

function CollectionOverview() {
  const [collectionData, setCollectionData] = useState({
    monday: null,
    wednesday: null,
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

  const renderCollectionDay = (day, title) => {
    const percentage = Math.min(
      100,
      Math.max(0, Number(day.collectionPercentage || 0)),
    );

    return (
      <div className="mb-7">
        <div className="flex flex-wrap justify-between gap-2 text-sm mb-2">
          <span>
            {title} · {day.paidCustomers} of {day.totalCustomers} paid
          </span>

          <span className="font-semibold">
            {formatCurrency(day.totalCollected)} of{" "}
            {formatCurrency(day.totalExpected)}
          </span>
        </div>

        <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#0D998B] rounded-full transition-all duration-500"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="flex justify-between mt-2 text-xs text-slate-400">
          <span>{formatDate(day.date)}</span>
          <span>{percentage.toFixed(2)}%</span>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h3 className="font-semibold text-lg mb-6">
          Monday vs Wednesday collection
        </h3>
        <p className="text-sm text-slate-400">Loading collection overview...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h3 className="font-semibold text-lg mb-6">
          Monday vs Wednesday collection
        </h3>
        <p className="text-sm text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6">
      <h3 className="font-semibold text-lg mb-6">
        Monday vs Wednesday collection
      </h3>

      {collectionData.monday &&
        renderCollectionDay(collectionData.monday, "Monday")}

      {collectionData.wednesday &&
        renderCollectionDay(collectionData.wednesday, "Wednesday")}
    </div>
  );
}

export default CollectionOverview;
