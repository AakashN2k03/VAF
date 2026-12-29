import { useEffect, useState } from "react";
import api from "../../services/api";

function WeeklyCollectionTrends() {
  const [weeklyData, setWeeklyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchWeeklyTrends = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          "/api/dashboard/weekly-collection-trends",
        );
        setWeeklyData(response.data.data || []);
      } catch (error) {
        console.error("Weekly Collection Trends Error:", error);
        setError("Failed to load weekly collection trends.");
      } finally {
        setLoading(false);
      }
    };

    fetchWeeklyTrends();
  }, []);

  const maxCollection = Math.max(
    ...weeklyData.map((week) => Number(week.totalCollected)),
    0,
  );

  const formatAmount = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-[#10182D]">
          Weekly Collection Trends
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Collection performance over the last 7 weeks
        </p>
      </div>

      {/* Loading */}
      {loading ? (
        <p className="text-sm text-slate-500 py-10 text-center">
          Loading weekly trends...
        </p>
      ) : error ? (
        <p className="text-sm text-red-500 py-10 text-center">{error}</p>
      ) : weeklyData.length === 0 ? (
        <p className="text-sm text-slate-500 py-10 text-center">
          No collection data available.
        </p>
      ) : (
        <>
          {/* Chart */}
          <div className="w-full overflow-x-auto">
            <div className="min-w-[550px]">
              <div className="h-64 flex items-end gap-4 sm:gap-7 border-b border-slate-200 px-2">
                {weeklyData.map((week) => {
                  const amount = Number(week.totalCollected);

                  const barHeight =
                    maxCollection > 0 ? (amount / maxCollection) * 100 : 0;

                  const isCurrentWeek = week.weekNumber === weeklyData.length;

                  return (
                    <div
                      key={week.weekStart}
                      className="flex-1 h-full flex flex-col justify-end items-center"
                    >
                      {/* Amount */}
                      <span className="text-xs font-semibold text-slate-700 mb-2 whitespace-nowrap">
                        {formatAmount(amount)}
                      </span>

                      {/* Bar */}
                      <div className="w-full h-[190px] flex items-end justify-center">
                        <div
                          title={`${week.weekLabel}: ${formatAmount(amount)}`}
                          className={`w-full max-w-14 rounded-t-lg transition-all duration-500 ${
                            isCurrentWeek ? "bg-indigo-600" : "bg-indigo-300"
                          }`}
                          style={{
                            height:
                              amount > 0 ? `${Math.max(barHeight, 3)}%` : "3px",
                          }}
                        />
                      </div>

                      {/* Week label */}
                      <span className="text-xs font-medium text-slate-600 mt-3">
                        Week {week.weekNumber}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Chart Footer */}
          <div className="flex items-center justify-between flex-wrap gap-3 mt-5">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-indigo-300" />
              <span className="text-xs text-slate-500">Previous weeks</span>

              <span className="w-3 h-3 rounded-sm bg-indigo-600 ml-3" />
              <span className="text-xs text-slate-500">Current week</span>
            </div>

            <p className="text-sm font-semibold text-[#10182D]">
              Total:{" "}
              {formatAmount(
                weeklyData.reduce(
                  (sum, week) => sum + Number(week.totalCollected),
                  0,
                ),
              )}
            </p>
          </div>
        </>
      )}
    </div>
  );
}

export default WeeklyCollectionTrends;
