import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Calendar,
  ChevronRight,
  ClipboardList,
  Edit,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  Trash2,
  User,
  Wrench,
  X,
} from "lucide-react";

import { enquiryService } from "../../services/enquiryService";
import type { Enquiry } from "../../types/enquiry";
import Pagination from "../../components/ui/pagination";

const STATUS_OPTIONS = ["All", "Pending", "In Progress", "Completed", "Cancelled"];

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

  // Handle Quick Status Change
  const handleStatusChange = async (enquiry: Enquiry, newStatus: string) => {
    try {
      await enquiryService.update(enquiry.id, { status: newStatus });
      setEnquiries((prev) =>
        prev.map((e) => (e.id === enquiry.id ? { ...e, status: newStatus } : e))
      );
      Swal.fire({
        title: "Status Updated!",
        text: `Enquiry status changed to "${newStatus}".`,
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

  const getStatusBadge = (currentStatus: string) => {
    const s = (currentStatus || "").toLowerCase();
    if (s.includes("complete") || s.includes("resolved") || s.includes("approved")) {
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    }
    if (s.includes("progress") || s.includes("assigned")) {
      return "bg-blue-50 text-blue-700 border-blue-200";
    }
    if (s.includes("cancel") || s.includes("reject")) {
      return "bg-red-50 text-red-700 border-red-200";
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
                  key={item}
                  type="button"
                  onClick={() => {
                    setStatus(item);
                    setCurrentPage(1);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    status === item
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {item}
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
                <th className="px-6 py-4 font-semibold text-slate-700">Preferred Date</th>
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
                      <div className="h-4 w-20 rounded bg-slate-100" />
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
                  <td colSpan={8} className="px-6 py-12 text-center">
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
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <User className="h-4 w-4" />
                          </div>
                          <div>
                            <span className="font-semibold text-slate-800">
                              {enquiry.name}
                            </span>
                            <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
                              <span className="flex items-center gap-1">
                                <Phone className="h-3 w-3 text-slate-400" />
                                {enquiry.phone}
                              </span>
                              {enquiry.email && (
                                <span className="flex items-center gap-1">
                                  <Mail className="h-3 w-3 text-slate-400" />
                                  {enquiry.email}
                                </span>
                              )}
                            </div>
                          </div>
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
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-xs text-slate-700">
                          <MapPin className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                          <span className="truncate max-w-[160px]" title={`${enquiry.address}, ${enquiry.city}, ${enquiry.state} - ${enquiry.pincode}`}>
                            {enquiry.city ? `${enquiry.city}, ${enquiry.state}` : enquiry.address}
                          </span>
                        </div>
                        {enquiry.pincode && (
                          <span className="mt-0.5 inline-block text-[10px] text-slate-400">
                            Pincode: {enquiry.pincode}
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-700">
                        {enquiry.preferred_date ? (
                          <div className="flex items-center gap-1.5 text-slate-600">
                            <Calendar className="h-3.5 w-3.5 text-slate-400" />
                            <span>{enquiry.preferred_date}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                        {enquiry.budget_min || enquiry.budget_max ? (
                          <p className="text-[11px] font-semibold text-emerald-600 mt-0.5">
                            ₹{enquiry.budget_min || 0} - ₹{enquiry.budget_max || "Above"}
                          </p>
                        ) : null}
                      </td>

                      <td className="px-6 py-4">
                        <select
                          value={enquiry.status || "Pending"}
                          onChange={(e) => handleStatusChange(enquiry, e.target.value)}
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold outline-none cursor-pointer ${getStatusBadge(
                            enquiry.status
                          )}`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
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
