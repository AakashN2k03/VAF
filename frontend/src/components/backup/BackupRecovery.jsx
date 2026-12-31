import { useCallback, useEffect, useState } from "react";
import {
  Database,
  Download,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Clock,
} from "lucide-react";

import api from "../../services/api.js";

function formatFileSize(bytes) {
  if (bytes < 1024) {
    return `${bytes} Bytes`;
  }

  return `${(bytes / 1024).toFixed(2)} KB`;
}

function formatDate(date) {
  return new Date(date).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function BackupRecovery() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const [latestBackup, setLatestBackup] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");

  // Fetch latest backup
  const fetchLatestBackup = useCallback(async () => {
    try {
      setHistoryLoading(true);
      setHistoryError("");

      const response = await api.get("/api/backups");

      const backups = response.data.data || [];

      setLatestBackup(backups.length > 0 ? backups[0] : null);
    } catch (error) {
      setHistoryError(
        error.response?.data?.message || "Unable to retrieve latest backup.",
      );
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  // Fetch latest backup when component loads
  useEffect(() => {
    fetchLatestBackup();
  }, [fetchLatestBackup]);

  // Create database backup
  const handleCreateBackup = async () => {
    try {
      setLoading(true);
      setMessage(null);

      await api.post("/api/backups");

      setMessage({
        type: "success",
        text: "Database backup created successfully.",
      });

      // Refresh latest backup details
      await fetchLatestBackup();
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to create database backup. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-7">
      {/* Page Introduction */}
      <div>
        <h3 className="text-lg font-semibold text-[#10182D]">
          Database Backup & Recovery
        </h3>

        <p className="text-sm text-slate-500 mt-1">
          Protect your finance data by creating database backups regularly.
        </p>
      </div>

      {/* Backup Status */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#EAF8F5] flex items-center justify-center">
            <ShieldCheck size={25} className="text-[#08796F}" />
          </div>

          <div>
            <h4 className="font-semibold text-[#10182D]">
              Database Protection
            </h4>

            <p className="text-sm text-slate-500 mt-1">
              Create a backup to keep a separate copy of your database.
            </p>
          </div>
        </div>
      </div>

      {/* Create Backup */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center">
            <Database size={23} className="text-[#08796F]" />
          </div>

          <div>
            <h4 className="font-semibold text-[#10182D]">
              Create Database Backup
            </h4>

            <p className="text-sm text-slate-500 mt-1">
              Save a complete copy of your current finance database.
            </p>
          </div>
        </div>

        <button
          onClick={handleCreateBackup}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#08796F] text-white text-sm font-medium hover:bg-[#06665E] disabled:opacity-60 disabled:cursor-not-allowed transition"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Creating Backup...
            </>
          ) : (
            <>
              <Download size={18} />
              Create Backup
            </>
          )}
        </button>

        {/* Success / Error Message */}
        {message && (
          <div
            className={`mt-5 p-4 rounded-xl flex items-start gap-3 ${
              message.type === "success"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {message.type === "success" ? (
              <CheckCircle2 size={20} className="shrink-0 mt-0.5" />
            ) : (
              <AlertCircle size={20} className="shrink-0 mt-0.5" />
            )}

            <p className="text-sm">{message.text}</p>
          </div>
        )}
      </div>

      {/* Latest Backup */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Clock size={20} className="text-slate-500" />

          <h4 className="font-semibold text-[#10182D]">Latest Backup</h4>
        </div>

        {historyLoading ? (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Loader2 size={17} className="animate-spin" />
            Loading latest backup...
          </div>
        ) : historyError ? (
          <p className="text-sm text-red-600">{historyError}</p>
        ) : latestBackup ? (
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-sm font-medium text-[#10182D] break-all">
              {latestBackup.fileName}
            </p>

            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-3">
              <p className="text-xs text-slate-500">
                Created: {formatDate(latestBackup.createdAt)}
              </p>

              <p className="text-xs text-slate-500">
                Size: {formatFileSize(latestBackup.fileSize)}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-400">
            No database backups available.
          </p>
        )}
      </div>
    </div>
  );
}

export default BackupRecovery;
