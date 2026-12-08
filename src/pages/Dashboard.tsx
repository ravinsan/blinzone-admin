import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ClipboardList,
  FileText,
  MapPin,
  Search,
  Tag,
  Users,
  Wrench,
} from "lucide-react";
import {
  dashboardService,
  type DashboardEnquiry,
} from "@/services/dashboardService";

type StatCardProps = {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
  iconClass: string;
};

type Enquiry = {
  id: number;
  enquiryNo: string;
  customer: string;
  service: string;
  location: string;
  status: string;
  date: string;
};

const formatEnquiry = (enquiry: DashboardEnquiry): Enquiry => {
  const parsedDate = enquiry.created_at ? new Date(enquiry.created_at) : null;
  const statusValue = String(enquiry.status ?? "").trim();
  const normalizedStatus = statusValue.toLowerCase();
  const status = ["Pending", "Assigned", "Quotation", "Completed"][
    ["0", "1", "2", "3"].indexOf(statusValue)
  ] || (
    normalizedStatus.includes("assign")
      ? "Assigned"
      : normalizedStatus.includes("quotation") || normalizedStatus.includes("quote")
        ? "Quotation"
        : normalizedStatus.includes("complete") || normalizedStatus.includes("resolved")
          ? "Completed"
          : normalizedStatus === "pending" || normalizedStatus === "new"
            ? "Pending"
            : statusValue || "Pending"
  );

  return {
    id: enquiry.id,
    enquiryNo: `ENQ-${enquiry.id}`,
    customer: enquiry.name || "—",
    service: enquiry.service?.name || "General Enquiry",
    location: [enquiry.address, enquiry.pincode].filter(Boolean).join(", ") || "—",
    status,
    date:
      parsedDate && !Number.isNaN(parsedDate.getTime())
        ? parsedDate.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
        : "—",
  };
};

const getEnquiryStatusClass = (status: string): string => {
  switch (status) {
    case "Assigned":
      return "bg-blue-50 text-blue-700";
    case "Quotation":
      return "bg-violet-50 text-violet-700";
    case "Completed":
      return "bg-emerald-50 text-emerald-700";
    default:
      return "bg-amber-50 text-amber-700";
  }
};

function StatCard({
  title,
  value,
  description,
  icon,
  iconClass,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>

          <h3 className="mt-2 text-2xl font-bold text-slate-800">
            {value}
          </h3>

          <p className="mt-1 text-xs text-slate-500">{description}</p>
        </div>

        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconClass}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [search, setSearch] = useState("");
  const [summary, setSummary] = useState<Awaited<
    ReturnType<typeof dashboardService.getSummary>
  > | null>(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;

    dashboardService
      .getSummary()
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch((error: unknown) => {
        console.error("Failed to load dashboard data:", error);
        if (active) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Failed to load dashboard data."
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const enquiries = useMemo(
    () => (summary?.recent_enquiries || []).map(formatEnquiry),
    [summary]
  );

  const filteredEnquiries = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) {
      return enquiries;
    }

    return enquiries.filter(
      (item) =>
        item.enquiryNo.toLowerCase().includes(keyword) ||
        item.customer.toLowerCase().includes(keyword) ||
        item.service.toLowerCase().includes(keyword) ||
        item.location.toLowerCase().includes(keyword) ||
        item.status.toLowerCase().includes(keyword)
    );
  }, [enquiries, search]);

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-slate-500">Home / Dashboard</p>

          <h1 className="mt-1 text-2xl font-bold text-slate-800">
            Dashboard Overview
          </h1>
        </div>

        <Link
          to="/enquiries"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-emerald-600"
        >
          <ClipboardList className="h-4 w-4" />
          View Enquiries
        </Link>
      </div>

      {loadError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          Failed to load dashboard data: {loadError}
        </div>
      )}

      {/* Stats */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Vendors"
          value={summary ? String(summary.total_vendors) : "—"}
          description="Registered vendors"
          icon={<Users className="h-6 w-6" />}
          iconClass="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Total Services"
          value={summary ? String(summary.total_services) : "—"}
          description="Available services"
          icon={<Wrench className="h-6 w-6" />}
          iconClass="bg-emerald-50 text-emerald-600"
        />

        <StatCard
          title="Categories"
          value={summary ? String(summary.total_categories) : "—"}
          description="Service categories"
          icon={<Tag className="h-6 w-6" />}
          iconClass="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Total Enquiries"
          value={summary ? String(summary.total_enquiries) : "—"}
          description="All customer enquiries"
          icon={<FileText className="h-6 w-6" />}
          iconClass="bg-emerald-50 text-emerald-600"
        />
      </div>

      {/* Recent Enquiries */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Recent Enquiries
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Latest customer enquiries
            </p>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search enquiries..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none transition focus:border-blue-400 focus:bg-white"
            />
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[800px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Enquiry
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Customer
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Service
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Location
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Status
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Date
                </th>

                <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredEnquiries.length > 0 ? (
                filteredEnquiries.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-slate-100 transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <span className="font-semibold text-blue-600">
                        {item.enquiryNo}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span className="font-medium text-slate-700">
                        {item.customer}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span className="text-slate-600">{item.service}</span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <MapPin className="h-4 w-4" />
                        {item.location}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getEnquiryStatusClass(item.status)}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-500">
                      {item.date}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
                      >
                        View
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-10 text-center text-sm text-slate-500"
                  >
                    No enquiries found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="space-y-4 p-4 md:hidden">
          {filteredEnquiries.length > 0 ? (
            filteredEnquiries.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-blue-600">
                      {item.enquiryNo}
                    </p>

                    <p className="mt-1 font-semibold text-slate-700">
                      {item.customer}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getEnquiryStatusClass(item.status)}`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-slate-600">
                    <Wrench className="h-4 w-4 text-slate-400" />
                    {item.service}
                  </div>

                  <div className="flex items-center gap-2 text-slate-600">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    {item.location}
                  </div>

                  <div className="flex items-center gap-2 text-slate-500">
                    <FileText className="h-4 w-4 text-slate-400" />
                    {item.date}
                  </div>
                </div>

                <button
                  type="button"
                  className="mt-4 flex w-full items-center justify-center gap-1 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-100"
                >
                  View Enquiry
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            ))
          ) : (
            <div className="py-8 text-center text-sm text-slate-500">
              No enquiries found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}