import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Building2,
  ClipboardList,
  FileText,
  MapPin,
  Search,
  Tag,
  Users,
  Wrench,
} from "lucide-react";

type StatCardProps = {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
  iconClass: string;
};

type ProgressBarProps = {
  label: string;
  value: number;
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

const enquiries: Enquiry[] = [
  {
    id: 1,
    enquiryNo: "ENQ-1001",
    customer: "Rahul Kumar",
    service: "AC Repair",
    location: "Noida",
    status: "New",
    date: "11 Sep 2026",
  },
  {
    id: 2,
    enquiryNo: "ENQ-1002",
    customer: "Amit Singh",
    service: "House Construction",
    location: "Delhi",
    status: "Assigned",
    date: "11 Sep 2026",
  },
  {
    id: 3,
    enquiryNo: "ENQ-1003",
    customer: "Priya Sharma",
    service: "Washing Machine Repair",
    location: "Ghaziabad",
    status: "Quotation",
    date: "10 Sep 2026",
  },
  {
    id: 4,
    enquiryNo: "ENQ-1004",
    customer: "Sanjay Verma",
    service: "Plumber",
    location: "Greater Noida",
    status: "Completed",
    date: "10 Sep 2026",
  },
  {
    id: 5,
    enquiryNo: "ENQ-1005",
    customer: "Neha Gupta",
    service: "Electrician",
    location: "Faridabad",
    status: "New",
    date: "09 Sep 2026",
  },
];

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

function ProgressBar({ label, value }: ProgressBarProps) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium text-slate-700">{label}</span>

        <span className="text-sm font-semibold text-slate-600">
          {value}%
        </span>
      </div>

      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [search, setSearch] = useState("");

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
  }, [search]);

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-slate-500">Home / Dashboard</p>

          <h1 className="mt-1 text-2xl font-bold text-slate-800">
            Dashboard Overview
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your service marketplace from one place.
          </p>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-emerald-600"
        >
          <ClipboardList className="h-4 w-4" />
          View Enquiries
        </button>
      </div>

      {/* Stats */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Vendors"
          value="128"
          description="+12 this month"
          icon={<Users className="h-6 w-6" />}
          iconClass="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Total Services"
          value="356"
          description="+28 this month"
          icon={<Wrench className="h-6 w-6" />}
          iconClass="bg-emerald-50 text-emerald-600"
        />

        <StatCard
          title="Categories"
          value="24"
          description="8 main categories"
          icon={<Tag className="h-6 w-6" />}
          iconClass="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="New Enquiries"
          value="86"
          description="+18% this week"
          icon={<FileText className="h-6 w-6" />}
          iconClass="bg-emerald-50 text-emerald-600"
        />
      </div>

      {/* Charts / Popular Services */}
      <div className="grid gap-6 xl:grid-cols-3">
        {/* Enquiry Overview */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                Enquiry Overview
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Enquiries received during the week
              </p>
            </div>

            <select
              defaultValue="7"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 outline-none focus:border-blue-400"
            >
              <option value="7">Last 7 Days</option>
              <option value="30">Last 30 Days</option>
              <option value="90">Last 90 Days</option>
            </select>
          </div>

          <div className="mt-8 flex h-64 items-end justify-between gap-3">
            {[
              { day: "Mon", value: 45 },
              { day: "Tue", value: 65 },
              { day: "Wed", value: 52 },
              { day: "Thu", value: 80 },
              { day: "Fri", value: 68 },
              { day: "Sat", value: 92 },
              { day: "Sun", value: 58 },
            ].map((item) => (
              <div
                key={item.day}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <span className="text-xs font-semibold text-slate-500">
                  {item.value}
                </span>

                <div className="flex h-48 w-full items-end justify-center">
                  <div
                    className="w-full max-w-10 rounded-t-lg bg-gradient-to-t from-blue-600 to-emerald-400 transition hover:opacity-80"
                    style={{ height: `${item.value}%` }}
                  />
                </div>

                <span className="text-xs text-slate-500">{item.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Popular Services */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Popular Services
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Most requested services
            </p>
          </div>

          <div className="mt-7 space-y-6">
            <ProgressBar label="AC Repair" value={85} />
            <ProgressBar label="Electrician" value={72} />
            <ProgressBar label="Plumber" value={65} />
            <ProgressBar label="Washing Machine" value={58} />
            <ProgressBar label="House Construction" value={48} />
          </div>
        </div>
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
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          item.status === "New"
                            ? "bg-blue-50 text-blue-600"
                            : item.status === "Assigned"
                              ? "bg-amber-50 text-amber-600"
                              : item.status === "Quotation"
                                ? "bg-purple-50 text-purple-600"
                                : "bg-emerald-50 text-emerald-600"
                        }`}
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
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      item.status === "New"
                        ? "bg-blue-50 text-blue-600"
                        : item.status === "Assigned"
                          ? "bg-amber-50 text-amber-600"
                          : item.status === "Quotation"
                            ? "bg-purple-50 text-purple-600"
                            : "bg-emerald-50 text-emerald-600"
                    }`}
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

      {/* Bottom Information */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <Building2 className="h-5 w-5" />
          </div>

          <h3 className="mt-4 font-semibold text-slate-800">
            Vendor Management
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Manage vendors, their service areas, documents and availability
            from the vendor section.
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
            <Wrench className="h-5 w-5" />
          </div>

          <h3 className="mt-4 font-semibold text-slate-800">
            Service Management
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Add and manage services, categories, pricing and service
            availability.
          </p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-emerald-50 p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
            <ClipboardList className="h-5 w-5" />
          </div>

          <h3 className="mt-4 font-semibold text-slate-800">
            Enquiry Management
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Receive enquiries and assign them to suitable vendors based on
            service and location.
          </p>
        </div>
      </div>
    </div>
  );
}