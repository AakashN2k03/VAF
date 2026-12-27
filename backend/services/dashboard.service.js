import { getDashboardKpis } from "../repositories/dashboard.repository.js";

export const fetchDashboardKpis = async () => {
  const kpis = await getDashboardKpis();

  return {
    totalCollectedToday: kpis.totalCollectedToday,
    totalDisbursedToday: kpis.totalDisbursedToday,
    pendingCollections: kpis.pendingCollections,
    activeLoans: kpis.activeLoans,
  };
};
