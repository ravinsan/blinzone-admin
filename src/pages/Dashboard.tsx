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
  to: string;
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
      return "bg-blue-100 text-blue-800";
    case "Completed":
      return "bg-blue-800 text-white";
    default:
      return "border border-blue-200 bg-white text-blue-700";
  }
};

function StatCard({
  title,
  value,
  description,
  to,
  icon,
  iconClass,
}: StatCardProps) {
  return (
    <Link
      to={to}
      aria-label={`${title}: ${description}`}
      className="group relative block overflow-hidden rounded-2xl border border-blue-100 bg-white p-5 shadow-sm shadow-blue-900/5 transition duration-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-900/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
    >
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-800 via-blue-600 to-blue-400" />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-blue-700/80">{title}</p>

          <h3 className="mt-3 text-3xl font-bold tracking-tight text-blue-950">
            {value}
          </h3>

          <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-blue-600/80 transition-colors group-hover:text-blue-700">
            <span>{description}</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </p>
        </div>

        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${iconClass}`}
        >
          {icon}
        </div>
      </div>
    </Link>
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
    <div className="space-y-7 rounded-3xl bg-gradient-to-br from-blue-50/70 via-white to-white p-3 sm:p-5">
      <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-blue-700 px-6 py-7 shadow-xl shadow-blue-900/10 sm:px-8 sm:py-9">
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 overflow-hidden sm:block">
          <div className="absolute -right-16 -top-36 size-80 rounded-full border-[30px] border-white/5" />
          <div className="absolute right-24 top-5 size-40 rounded-full border border-blue-200/20" />
          <div className="absolute -bottom-20 right-20 size-56 rounded-full bg-blue-300/20 blur-3xl" />
        </div>

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">
              Blinzone Admin
            </p>
            <p className="mt-2 text-sm text-blue-100/75">
              Home <span className="px-1 text-white/50">/</span> Dashboard
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Dashboard Overview
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100/80 sm:text-base">
              Track your marketplace activity and customer enquiries in one place.
            </p>
          </div>

          <Link
            to="/enquiries"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white px-4 py-3 text-sm font-semibold text-blue-800 shadow-lg shadow-black/15 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-blue-900"
          >
            <ClipboardList className="h-4 w-4" />
            View Enquiries
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {loadError && (
        <div
          role="alert"
          className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800"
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
          to="/vendors"
          icon={<Users className="h-6 w-6" />}
          iconClass="bg-blue-50 text-blue-700"
        />

        <StatCard
          title="Total Services"
          value={summary ? String(summary.total_services) : "—"}
          description="Available services"
          to="/services"
          icon={<Wrench className="h-6 w-6" />}
          iconClass="bg-blue-100 text-blue-800"
        />

        <StatCard
          title="Categories"
          value={summary ? String(summary.total_categories) : "—"}
          description="Service categories"
          to="/categories"
          icon={<Tag className="h-6 w-6" />}
          iconClass="bg-blue-100 text-blue-800"
        />

        <StatCard
          title="Total Enquiries"
          value={summary ? String(summary.total_enquiries) : "—"}
          description="All customer enquiries"
          to="/enquiries"
          icon={<FileText className="h-6 w-6" />}
          iconClass="bg-blue-800 text-white"
        />
      </div>

      {/* Recent Enquiries */}
      <div className="overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-sm shadow-blue-900/5">
        <div className="flex flex-col gap-4 border-b border-blue-100 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-blue-950">
                Recent Enquiries
              </h2>
              <p className="mt-0.5 text-sm text-blue-700/70">
                The latest requests from your customers
              </p>
            </div>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-400" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search enquiries..."
              className="h-11 w-full rounded-xl border border-blue-200 bg-white pl-9 pr-3 text-sm text-blue-950 outline-none transition placeholder:text-blue-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[800px]">
            <thead>
              <tr className="border-b border-blue-100 bg-blue-50/80">
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-blue-800">
                  Enquiry
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-blue-800">
                  Customer
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-blue-800">
                  Service
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-blue-800">
                  Location
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-blue-800">
                  Status
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-blue-800">
                  Date
                </th>

                <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wide text-blue-800">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredEnquiries.length > 0 ? (
                filteredEnquiries.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-blue-100 transition hover:bg-blue-50/50"
                  >
                    <td className="px-6 py-4">
                      <span className="font-semibold text-blue-600">
                        {item.enquiryNo}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span className="font-medium text-blue-950">
                        {item.customer}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span className="text-blue-700/80">{item.service}</span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-blue-700/70">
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

                    <td className="px-6 py-4 text-sm text-blue-700/70">
                      {item.date}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`/enquiries/${item.id}/edit`}
                        className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-blue-700 transition hover:bg-blue-50"
                      >
                        View
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-10 text-center text-sm text-blue-700/70"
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
                className="rounded-xl border border-blue-100 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-blue-600">
                      {item.enquiryNo}
                    </p>

                    <p className="mt-1 font-semibold text-blue-950">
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
                  <div className="flex items-center gap-2 text-blue-700/80">
                    <Wrench className="h-4 w-4 text-blue-500" />
                    {item.service}
                  </div>

                  <div className="flex items-center gap-2 text-blue-700/80">
                    <MapPin className="h-4 w-4 text-blue-500" />
                    {item.location}
                  </div>

                  <div className="flex items-center gap-2 text-blue-700/70">
                    <FileText className="h-4 w-4 text-blue-500" />
                    {item.date}
                  </div>
                </div>

                <Link
                  to={`/enquiries/${item.id}/edit`}
                  className="mt-4 flex w-full items-center justify-center gap-1 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-100"
                >
                  View Enquiry
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            ))
          ) : (
            <div className="py-8 text-center text-sm text-blue-700/70">
              No enquiries found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}