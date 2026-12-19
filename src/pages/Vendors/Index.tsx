import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Building2,
  ChevronDown,
  ChevronRight,
  CircleDot,
  CreditCard,
  Edit,
  Mail,
  MapPin,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";

import { vendorService } from "@/services/vendorService";
import type { Vendor } from "@/types/vendor";
import Pagination from "@/components/ui/pagination";

export default function VendorIndex() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(false);

  // Filter states
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [serviceArea, setServiceArea] = useState("All");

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

  // Load vendors
  const loadVendors = useCallback(async () => {
    setLoading(true);
    try {
      const res = await vendorService.getAll({
        search: debouncedSearch.trim() || undefined,
        status: status !== "All" ? status : undefined,
        service_area: serviceArea !== "All" ? serviceArea : undefined,
        page: currentPage,
      });

      setVendors(res.data || []);
      setCurrentPage(res.current_page || 1);
      setTotalPages(res.last_page || 1);
      setTotalItems(res.total || 0);
      setFrom(res.from || 0);
      setTo(res.to || 0);
      setPerPage(res.per_page || 10);
    } catch (error) {
      console.error("Failed to load vendors:", error);
      setVendors([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, serviceArea, currentPage]);

  useEffect(() => {
    loadVendors();
  }, [loadVendors]);

  const hasActiveFilters =
    Boolean(search.trim()) || status !== "All" || serviceArea !== "All";

  const handleClearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setStatus("All");
    setServiceArea("All");
    setCurrentPage(1);
  };

  // Toggle Status
  const handleToggleStatus = async (item: Vendor) => {
    try {
      await vendorService.toggleStatus(item.id);
      setVendors((prev) =>
        prev.map((v) =>
          v.id === item.id
            ? { ...v, status: v.status === "Active" ? "Inactive" : "Active" }
            : v
        )
      );
      Swal.fire({
        title: "Updated!",
        text: `Vendor status changed to ${item.status === "Active" ? "Inactive" : "Active"}.`,
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: "Failed to update vendor status.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    }
  };

  // Delete Vendor
  const handleDelete = async (item: Vendor) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Do you want to delete vendor "${item.business_name || item.owner_name}"? All associated addresses and bank details will also be deleted.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete vendor",
      cancelButtonText: "Cancel",
      reverseButtons: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
    });

    if (!result.isConfirmed) return;

    try {
      await vendorService.delete(item.id);
      Swal.fire({
        title: "Deleted!",
        text: "Vendor has been deleted successfully.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      });
      loadVendors();
    } catch (error: any) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: error?.message || "Failed to delete vendor.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-slate-500">
            <span>Manage Vendors</span>
            <ChevronRight className="h-4 w-4" />
            <span className="font-medium text-slate-700">Vendors</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            All Vendors
          </h1>
        </div>

        <Link
          to="/vendors/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-orange-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-orange-800 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Vendor
        </Link>
      </div>

      {/* Main Card */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Search & Status Bar */}
        <div className="border-b border-slate-200 p-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Search Input */}
            <div className="relative w-full lg:max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search business, owner, phone, or email..."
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

            {/* Filter Dropdowns */}
            <div className="grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
              {/* Service Area Dropdown */}
              <div className="relative sm:min-w-[185px]">
                <MapPin
                  className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transition ${
                    serviceArea !== "All" ? "text-blue-600" : "text-slate-400"
                  }`}
                />
                <select
                  id="vendor-service-area-filter"
                  aria-label="Filter by service area"
                  value={serviceArea}
                  onChange={(e) => {
                    setServiceArea(e.target.value);
                    setCurrentPage(1);
                  }}
                  className={`h-11 w-full appearance-none rounded-xl border pl-9 pr-9 text-sm font-medium outline-none transition cursor-pointer ${
                    serviceArea !== "All"
                      ? "border-blue-300 bg-blue-50/70 text-blue-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                  }`}
                >
                  <option value="All">All Service Areas</option>
                  <option value="1">Pan India</option>
                  <option value="2">Local Area</option>
                </select>
                <ChevronDown
                  className={`pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 transition ${
                    serviceArea !== "All" ? "text-blue-600" : "text-slate-400"
                  }`}
                />
              </div>

              {/* Status Dropdown */}
              <div className="relative sm:min-w-[155px]">
                {status === "Active" ? (
                  <span className="pointer-events-none absolute left-3.5 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-emerald-500" />
                ) : status === "Inactive" ? (
                  <span className="pointer-events-none absolute left-3.5 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-red-500" />
                ) : (
                  <CircleDot className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                )}
                <select
                  id="vendor-status-filter"
                  aria-label="Filter by status"
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    setCurrentPage(1);
                  }}
                  className={`h-11 w-full appearance-none rounded-xl border pl-9 pr-9 text-sm font-medium outline-none transition cursor-pointer ${
                    status === "Active"
                      ? "border-emerald-300 bg-emerald-50/70 text-emerald-700 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                      : status === "Inactive"
                        ? "border-red-300 bg-red-50/70 text-red-700 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                  }`}
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
                <ChevronDown
                  className={`pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 transition ${
                    status === "Active"
                      ? "text-emerald-600"
                      : status === "Inactive"
                        ? "text-red-600"
                        : "text-slate-400"
                  }`}
                />
              </div>

              {/* Clear Filters */}
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800 cursor-pointer"
                  title="Reset all filters"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="border-b border-slate-100 bg-slate-50/75 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-6 py-4 font-semibold text-center w-16">S.N.</th>
                <th className="px-6 py-4 font-semibold text-slate-700">Vendor / Store</th>
                <th className="px-6 py-4 font-semibold text-slate-700">Contact Details</th>
                <th className="px-6 py-4 font-semibold text-slate-700">Reference By</th>
                <th className="px-6 py-4 font-semibold text-slate-700">Service Area</th>
                <th className="px-6 py-4 font-semibold text-slate-700">Categories & Subcategories</th>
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
                      <div className="h-4 w-40 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-32 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-28 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-28 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-28 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-6 w-16 rounded-full bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-20 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="ml-auto h-8 w-24 rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : vendors.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center">
                    <div className="mx-auto max-w-sm text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                        <Users className="h-6 w-6" />
                      </div>
                      <h3 className="mt-4 font-semibold text-slate-800">
                        No Vendors Found
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {debouncedSearch || status !== "All" || serviceArea !== "All"
                          ? "No vendors match your search criteria. Try clearing filters."
                          : "Start onboarding vendors to show them here."}
                      </p>
                      <div className="mt-5 flex items-center justify-center gap-2.5">
                        {hasActiveFilters && (
                          <button
                            type="button"
                            onClick={handleClearFilters}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
                          >
                            <RotateCcw className="h-4 w-4" />
                            Clear Filters
                          </button>
                        )}
                        <Link
                          to="/vendors/create"
                          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                          Add First Vendor
                        </Link>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                vendors.map((vendor, index) => {
                  const serialNumber = (currentPage - 1) * perPage + index + 1;
                  const isActive = vendor.status === "Active";
                  const categoryGroups = new Map<
                    string,
                    { name: string; subcategories: string[] }
                  >();
                  (vendor.vendor_categories || []).forEach((assignment) => {
                    const categoryKey = String(
                      assignment.category_id ??
                        assignment.category?.id ??
                        assignment.category?.name ??
                        "unknown",
                    );
                    const group = categoryGroups.get(categoryKey) || {
                      name: assignment.category?.name || "Unknown category",
                      subcategories: [],
                    };
                    const subcategoryName = assignment.subcategory?.name;
                    if (
                      subcategoryName &&
                      !group.subcategories.includes(subcategoryName)
                    ) {
                      group.subcategories.push(subcategoryName);
                    }
                    categoryGroups.set(categoryKey, group);
                  });

                  return (
                    <tr
                      key={vendor.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4 text-center text-xs font-semibold text-slate-400">
                        {serialNumber}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {vendor.logo ? (
                            <img
                              src={vendor.logo}
                              alt={vendor.business_name}
                              className="h-10 w-10 rounded-xl object-cover border border-slate-100"
                              onError={(e) => {
                                (e.currentTarget as HTMLElement).style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                              <Building2 className="h-5 w-5" />
                            </div>
                          )}
                          <div>
                            <span className="font-semibold text-slate-800">
                              {vendor.business_name}
                            </span>
                            <p className="text-xs text-slate-400">
                              Owner: {vendor.owner_name}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-0.5 text-xs text-slate-600">
                          <span className="flex items-center gap-1.5 font-medium">
                            <Phone className="h-3 w-3 text-slate-400" />
                            {vendor.phone}
                          </span>
                          {vendor.email && (
                            <span className="flex items-center gap-1.5 text-slate-400">
                              <Mail className="h-3 w-3" />
                              {vendor.email}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-600">
                        {vendor.reference_by || <span className="text-slate-400">-</span>}
                      </td>

                      <td className="px-6 py-4 text-xs">
                        {vendor.service_area === 2 ? (
                          <div className="space-y-1">
                            <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                              Local Area
                            </span>
                            {vendor.pin_code && (
                              <p className="font-medium text-slate-700">
                                Pin: {vendor.pin_code}
                              </p>
                            )}
                            {vendor.local_address && (
                              <p className="max-w-[180px] truncate text-slate-500" title={vendor.local_address}>
                                {vendor.local_address}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                            Pan India
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        {categoryGroups.size > 0 ? (
                          <div className="flex min-w-56 flex-col gap-2">
                            {Array.from(categoryGroups.entries()).map(
                              ([categoryKey, group]) => (
                                <div
                                  key={categoryKey}
                                  className="rounded-xl border border-blue-100 bg-blue-50/70 px-3 py-2"
                                >
                                  <div className="flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-blue-600" />
                                    <span className="text-xs font-semibold text-slate-800">
                                      {group.name}
                                    </span>
                                  </div>
                                  {group.subcategories.length > 0 ? (
                                    <div className="ml-4 mt-1.5 flex flex-wrap gap-1.5">
                                      {group.subcategories.map((name) => (
                                        <span
                                          key={name}
                                          className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600"
                                        >
                                          {name}
                                        </span>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="ml-4 mt-1 text-[11px] text-slate-500">
                                      No subcategory
                                    </p>
                                  )}
                                </div>
                              ),
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">-</span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(vendor)}
                          title="Click to toggle status"
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                            isActive
                              ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "bg-red-50 text-red-700 hover:bg-red-100"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isActive ? "bg-emerald-500" : "bg-red-500"
                            }`}
                          />
                          {vendor.status}
                        </button>
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-500">
                        {vendor.createdAt || "-"}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Addresses link */}
                          <Link
                            to={`/vendor-addresses?vendor_id=${vendor.id}`}
                            className="flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2 text-xs font-medium text-slate-600 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                            title="Manage Addresses"
                          >
                            <MapPin className="h-3.5 w-3.5" />
                            <span>Addresses</span>
                          </Link>

                          {/* Bank details link */}
                          <Link
                            to={`/vendor-bank?vendor_id=${vendor.id}`}
                            className="flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2 text-xs font-medium text-slate-600 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-600 cursor-pointer"
                            title="Manage Bank Details"
                          >
                            <CreditCard className="h-3.5 w-3.5" />
                            <span>Bank</span>
                          </Link>

                          {/* Edit button */}
                          <Link
                            to={`/vendors/${vendor.id}/edit`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                            title="Edit Vendor"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>

                          {/* Delete button */}
                          <button
                            type="button"
                            onClick={() => handleDelete(vendor)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-red-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            title="Delete Vendor"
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

        {/* Pagination */}
        {totalItems > 0 && (
          <div className="border-t border-slate-100 p-4">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              from={from}
              to={to}
              perPage={perPage}
              itemName="vendors"
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>
    </div>
  );
}
