import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  ChevronRight,
  ClipboardList,
  Edit,
  MapPin,
  Plus,
  Search,
  Trash2,
  Wrench,
  X,
} from "lucide-react";

import { enquiryService } from "@/services/enquiryService";
import type { Enquiry } from "@/types/enquiry";
import Pagination from "@/components/ui/pagination";

const STATUS_OPTIONS = [
  { label: "All", value: "All" },
  { label: "Pending", value: "0" },
  { label: "Assigned", value: "1" },
  { label: "Quotation", value: "2" },
  { label: "Completed", value: "3" },
];

const getStatusCode = (status: string | number): string => {
  const value = String(status ?? "").trim();
  if (["0", "1", "2", "3"].includes(value)) return value;

  const normalized = value.toLowerCase();
  if (normalized.includes("assign")) return "1";
  if (normalized.includes("quotation") || normalized.includes("quote")) return "2";
  if (normalized.includes("complete") || normalized.includes("resolved")) return "3";
  return "0";
};

const getStatusLabel = (status: string | number): string => {
  return ["Pending", "Assigned", "Quotation", "Completed"][Number(getStatusCode(status))];
};

export default function EnquiryIndex() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("All");

  // Server-side pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [from, setFrom] = useState<number | null>(null);
  const [to, setTo] = useState<number | null>(null);
  const [perPage, setPerPage] = useState(10);

  // Debounce search input (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Load enquiries
  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await enquiryService.getAll({
        search: debouncedSearch.trim() || undefined,
        status: status !== "All" ? status : undefined,
        page: currentPage,
      });

      setEnquiries(res.data || []);
      setCurrentPage(res.current_page || 1);
      setTotalPages(res.last_page || 1);
      setTotalItems(res.total || 0);
      setFrom(res.from || 0);
      setTo(res.to || 0);
      setPerPage(res.per_page || 10);
    } catch (error) {
      console.error("Failed to load enquiries:", error);
      setEnquiries([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, currentPage]);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  // Handle Status Change
  const handleStatusChange = async (enquiry: Enquiry) => {
    const currentStatusCode = getStatusCode(enquiry.status);
    const result = await Swal.fire({
      title: "Change Enquiry Status",
      text: `Select a new status for ${enquiry.name || "this enquiry"}.`,
      input: "select",
      inputOptions: {
        0: "Pending",
        1: "Assigned",
        2: "Quotation",
        3: "Completed",
      },
      inputValue: currentStatusCode,
      inputLabel: "Status",
      showCancelButton: true,
      confirmButtonText: "Submit",
      cancelButtonText: "Cancel",
      reverseButtons: true,
      confirmButtonColor: "#2563eb",
      cancelButtonColor: "#64748b",
    });

    if (!result.isConfirmed || result.value === undefined) return;

    const newStatusCode = String(result.value);
    if (newStatusCode === currentStatusCode) return;

    try {
      await enquiryService.updateStatus(enquiry.id, newStatusCode);
      setEnquiries((prev) =>
        prev.map((e) =>
          e.id === enquiry.id ? { ...e, status: newStatusCode } : e
        )
      );
      Swal.fire({
        title: "Status Updated!",
        text: `Enquiry status changed to "${getStatusLabel(newStatusCode)}".`,
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error: any) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: error?.message || "Failed to update enquiry status.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    }
  };

  // Delete Enquiry
  const handleDelete = async (enquiry: Enquiry) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Do you want to delete enquiry from "${enquiry.name}"? This cannot be undone.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
      reverseButtons: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
    });

    if (!result.isConfirmed) return;

    try {
      await enquiryService.delete(enquiry.id);
      Swal.fire({
        title: "Deleted!",
        text: "Enquiry has been deleted successfully.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      });
      loadEnquiries();
    } catch (error: any) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: error?.message || "Failed to delete enquiry.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    }
  };

  const getStatusBadge = (currentStatus: string | number) => {
    const code = getStatusCode(currentStatus);
    if (code === "3") {
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    }
    if (code === "1") {
      return "bg-blue-50 text-blue-700 border-blue-200";
    }
    if (code === "2") {
      return "bg-violet-50 text-violet-700 border-violet-200";
    }
    return "bg-amber-50 text-amber-700 border-amber-200";
  };

  return (
    <div className="space-y-6">
      {/* ================= PAGE HEADER ================= */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-slate-500">
            <span>Customer Desk</span>
            <ChevronRight className="h-4 w-4" />
            <span className="font-medium text-slate-700">Enquiries</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            All Enquiries
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Track and manage incoming service enquiries and customer requests.
          </p>
        </div>

        <Link
          to="/enquiries/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-emerald-600 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Create Enquiry
        </Link>
      </div>

      {/* ================= MAIN CARD ================= */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* ================= SEARCH & STATUS BAR ================= */}
        <div className="border-b border-slate-200 p-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Search Input */}
            <div className="relative w-full lg:max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by customer name, phone, or email..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Status Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1">
              {STATUS_OPTIONS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => {
                    setStatus(item.value);
                    setCurrentPage(1);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    status === item.value
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ================= TABLE ================= */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="border-b border-slate-100 bg-slate-50/75 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-6 py-4 font-semibold text-center w-16">S.N.</th>
                <th className="px-6 py-4 font-semibold text-slate-700">Customer Info</th>
                <th className="px-6 py-4 font-semibold text-slate-700">Service Requested</th>
                <th className="px-6 py-4 font-semibold text-slate-700">Location</th>
                <th className="px-6 py-4 font-semibold text-slate-700">Status</th>
                <th className="px-6 py-4 font-semibold text-slate-700">Created Date</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-4 text-center">
                      <div className="mx-auto h-4 w-6 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-36 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-28 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-28 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-6 w-20 rounded-full bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-20 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="ml-auto h-8 w-16 rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : enquiries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="mx-auto max-w-sm text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                        <ClipboardList className="h-6 w-6" />
                      </div>
                      <h3 className="mt-4 font-semibold text-slate-800">
                        No Enquiries Found
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {debouncedSearch || status !== "All"
                          ? "No enquiries match your active search or status filters."
                          : "No customer enquiries have been received yet."}
                      </p>
                      <div className="mt-5">
                        <Link
                          to="/enquiries/create"
                          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                          Create First Enquiry
                        </Link>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                enquiries.map((enquiry, index) => {
                  const serialNumber = (currentPage - 1) * perPage + index + 1;

                  return (
                    <tr
                      key={enquiry.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4 text-center text-xs font-semibold text-slate-400">
                        {serialNumber}
                      </td>

                      <td className="px-6 py-4">
                        <div className="space-y-0.5">
                          <div className="font-semibold text-slate-800">
                            {enquiry.name}
                          </div>
                          {enquiry.email && (
                            <div className="text-xs text-slate-500">
                              {enquiry.email}
                            </div>
                          )}
                          {enquiry.phone && (
                            <div className="text-xs text-slate-500">
                              {enquiry.phone}
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        {enquiry.service ? (
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 border border-blue-100">
                            <Wrench className="h-3 w-3 text-blue-600" />
                            {enquiry.service.name}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">General Enquiry</span>
                        )}
                        {enquiry.work_type && (
                          <p className="mt-1 text-[11px] text-slate-500">
                            Type: {enquiry.work_type}
                          </p>
                        )}
                        {enquiry.budget_min || enquiry.budget_max ? (
                          <p className="mt-1 text-[11px] font-semibold text-emerald-600">
                            ₹{enquiry.budget_min || 0} - ₹{enquiry.budget_max || "Above"}
                          </p>
                        ) : null}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-start gap-1.5 text-xs text-slate-700">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-slate-400" />
                          <div className="max-w-xs space-y-0.5 whitespace-normal break-words">
                            {enquiry.address && <div>{enquiry.address}</div>}
                            {(enquiry.city || enquiry.state) && (
                              <div>
                                {[enquiry.city, enquiry.state].filter(Boolean).join(", ")}
                              </div>
                            )}
                            {enquiry.pincode && (
                              <div className="text-[10px] text-slate-400">
                                Pincode: {enquiry.pincode}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(enquiry)}
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold outline-none cursor-pointer transition hover:shadow-sm ${getStatusBadge(
                            enquiry.status
                          )}`}
                          title="Change enquiry status"
                        >
                          {getStatusLabel(enquiry.status)}
                        </button>
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-500">
                        {enquiry.createdAt || "-"}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/enquiries/${enquiry.id}/edit`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                            title="Edit Enquiry"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleDelete(enquiry)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-red-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            title="Delete Enquiry"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ================= PAGINATION ================= */}
        {totalItems > 0 && (
          <div className="border-t border-slate-100 p-4">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              from={from}
              to={to}
              perPage={perPage}
              itemName="enquiries"
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>
    </div>
  );
}
