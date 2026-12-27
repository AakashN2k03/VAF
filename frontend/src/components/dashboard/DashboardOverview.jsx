import SummaryCards from "./SummaryCards";
import CollectionOverview from "./CollectionOverview";
import PendingCustomers from "./PendingCustomers";
import RecentPayments from "./RecentPayments";
import ReportsDownload from "./ReportsDownload";

function DashboardOverview({ search, onViewAll }) {
  return (
    <div className="space-y-7">
      <SummaryCards />

      {/* Collection Progress and Pending Customers */}
      <section className="grid grid-cols-1 xl:grid-cols-[1.8fr_0.9fr] gap-5">
        <CollectionOverview />
        <PendingCustomers search={search} />
      </section>

      <RecentPayments onViewAll={onViewAll} />

      {/* Reports and Downloads */}
      <ReportsDownload />
    </div>
  );
}

export default DashboardOverview;
