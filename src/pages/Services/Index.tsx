import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Briefcase,
  ChevronRight,
  Edit,
  Filter,
  Plus,
  Search,
  Tag,
  Trash2,
  Users,
  X,
} from "lucide-react";

import { serviceService } from "@/services/serviceService";
import { categoryService, type CategoryItem } from "@/services/categoryService";
import type { Service } from "@/types/service";
import Pagination from "@/components/ui/pagination";
import AsyncSelect from "@/components/ui/async-select";

export default function ServiceIndex() {
  const [services, setServices] = useState<Service[]>([]);
  const [subcategories, setSubcategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Filter states
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryId, setCategoryId] = useState("All");
  const [subcategoryId, setSubcategoryId] = useState("All");
  const [status, setStatus] = useState("All");
  const [showFilters, setShowFilters] = useState(false);

  // Server-side pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [from, setFrom] = useState<number | null>(null);
  const [to, setTo] = useState<number | null>(null);
  const [perPage, setPerPage] = useState(10);

  const loadCategoryOptions = useCallback(
    async (query: string, pageNum: number) => {
      const res = await categoryService.getOptions(query, pageNum);
      return {
        ...res,
        options: (res.options || []).filter(
          (opt) => !opt.data?.parent_id || Number(opt.data.parent_id) === 0
        ),
      };
    },
    []
  );

  // Load subcategories when a main category is selected
  useEffect(() => {
    if (categoryId === "All") {
      setSubcategories([]);
      setSubcategoryId("All");
      return;
    }

    categoryService
      .getSubCategories(categoryId)
      .then((data) => setSubcategories(data))
      .catch((err) => {
        console.error("Failed to load subcategories:", err);
        setSubcategories([]);
      });
  }, [categoryId]);

  // Debounce search input (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Load services from API
  const loadServices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await serviceService.getAll({
        search: debouncedSearch.trim() || undefined,
        category_id: categoryId !== "All" ? categoryId : undefined,
        subcategory_id: subcategoryId !== "All" ? subcategoryId : undefined,
        status: status !== "All" ? status : undefined,
        page: currentPage,
      });

      setServices(res.data || []);
      setCurrentPage(res.current_page || 1);
      setTotalPages(res.last_page || 1);
      setTotalItems(res.total || 0);
      setFrom(res.from || 0);
      setTo(res.to || 0);
      setPerPage(res.per_page || 10);
    } catch (error) {
      console.error("Failed to load services:", error);
      setServices([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, categoryId, subcategoryId, status, currentPage]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  // Toggle Status
  const handleToggleStatus = async (item: Service) => {
    try {
      await serviceService.toggleStatus(item.id);
      setServices((prev) =>
        prev.map((s) =>
          s.id === item.id
            ? { ...s, status: s.status === "Active" ? "Inactive" : "Active" }
            : s
        )
      );
      Swal.fire({
        title: "Updated!",
        text: `Service status changed to ${item.status === "Active" ? "Inactive" : "Active"}.`,
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: "Failed to update service status.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    }
  };

  // Delete Service
  const handleDelete = async (item: Service) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Do you want to delete "${item.name}"? This action cannot be undone.`,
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
      await serviceService.delete(item.id);
      Swal.fire({
        title: "Deleted!",
        text: "Service has been deleted successfully.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      });
      loadServices();
    } catch (error: any) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: error?.message || "Failed to delete service.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    }
  };

  const handleClearFilters = () => {
    setSearch("");
    setCategoryId("All");
    setSubcategoryId("All");
    setStatus("All");
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {/* ================= PAGE HEADER ================= */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-slate-500">
            <span>Master</span>
            <ChevronRight className="h-4 w-4" />
            <span className="font-medium text-slate-700">Service</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            All Services
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage services offered by vendors across various categories.
          </p>
        </div>

        <Link
          to="/services/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-emerald-600 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Service
        </Link>
      </div>

      {/* ================= MAIN CARD ================= */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* ================= SEARCH & FILTER HEADER ================= */}
        <div className="border-b border-slate-200 p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search Input */}
            <div className="relative w-full lg:max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search service name, slug, or description..."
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

            {/* Filter Toggle */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowFilters((prev) => !prev)}
                className={`inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition cursor-pointer ${
                  showFilters || categoryId !== "All" || subcategoryId !== "All" || status !== "All"
                    ? "border-blue-200 bg-blue-50 text-blue-600"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Filter className="h-4 w-4" />
                Filters
                {(categoryId !== "All" || subcategoryId !== "All" || status !== "All") && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                    {(categoryId !== "All" ? 1 : 0) +
                      (subcategoryId !== "All" ? 1 : 0) +
                      (status !== "All" ? 1 : 0)}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* ================= EXTENDED FILTERS ================= */}
          {showFilters && (
            <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-4">
                  {/* Category Filter */}
                  <div className="flex items-center gap-2 min-w-[230px]">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Category:
                    </span>
                    <AsyncSelect
                      value={categoryId}
                      onChange={(val) => {
                        setCategoryId(val || "All");
                        setSubcategoryId("All");
                        setCurrentPage(1);
                      }}
                      loadOptions={loadCategoryOptions}
                      allOptionLabel="All Categories"
                      placeholder="All Categories"
                      searchPlaceholder="Search category..."
                      isClearable
                      triggerClassName="!h-9 !rounded-lg !text-xs"
                    />
                  </div>

                  {/* Subcategory Filter */}
                  {categoryId !== "All" && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Subcategory:
                      </span>
                      <select
                        value={subcategoryId}
                        onChange={(e) => {
                          setSubcategoryId(e.target.value);
                          setCurrentPage(1);
                        }}
                        className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 cursor-pointer"
                      >
                        <option value="All">All Subcategories</option>
                        {subcategories.map((sc) => (
                          <option key={sc.id} value={String(sc.id)}>
                            {sc.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Status Filter */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Status:
                    </span>
                    <div className="flex items-center rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
                      {["All", "Active", "Inactive"].map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => {
                            setStatus(item);
                            setCurrentPage(1);
                          }}
                          className={`rounded-md px-3 py-1 text-xs font-medium transition cursor-pointer ${
                            status === item
                              ? "bg-blue-600 text-white shadow-sm"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {(search || categoryId !== "All" || subcategoryId !== "All" || status !== "All") && (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-red-600 transition cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    Reset all filters
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ================= TABLE ================= */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="border-b border-slate-100 bg-slate-50/75 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-6 py-4 font-semibold text-center w-16">S.N.</th>
                <th className="px-6 py-4 font-semibold text-slate-700">Service</th>
                <th className="px-6 py-4 font-semibold text-slate-700">Vendor</th>
                <th className="px-6 py-4 font-semibold text-slate-700">Category</th>
                <th className="px-6 py-4 font-semibold text-slate-700">Price</th>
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
                      <div className="h-4 w-28 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-28 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-20 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-6 w-16 rounded-full bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-24 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="ml-auto h-8 w-16 rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : services.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <div className="mx-auto max-w-sm text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                        <Briefcase className="h-6 w-6" />
                      </div>
                      <h3 className="mt-4 font-semibold text-slate-800">
                        No Services Found
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {debouncedSearch || categoryId !== "All" || status !== "All"
                          ? "No services match your active filters. Try adjusting them."
                          : "Start adding services to display them here."}
                      </p>
                      <div className="mt-5">
                        <Link
                          to="/services/create"
                          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                          Add First Service
                        </Link>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                services.map((item, index) => {
                  const serialNumber = (currentPage - 1) * perPage + index + 1;
                  const isActive = item.status === "Active";

                  return (
                    <tr
                      key={item.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4 text-center text-xs font-semibold text-slate-400">
                        {serialNumber}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-10 w-10 rounded-xl object-cover border border-slate-100"
                              onError={(e) => {
                                (e.currentTarget as HTMLElement).style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                              <Briefcase className="h-5 w-5" />
                            </div>
                          )}
                          <div>
                            <span className="font-semibold text-slate-800">
                              {item.name}
                            </span>
                            <p className="text-xs text-slate-400">
                              /{item.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                          <Users className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                          <span className="truncate max-w-[150px]">
                            {item.vendor?.business_name || item.vendor?.owner_name || `Vendor #${item.vendor_id}`}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-0.5">
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-700">
                            <Tag className="h-3 w-3 text-slate-400" />
                            {item.category?.name || "Uncategorized"}
                          </span>
                          {item.subcategory && (
                            <span className="text-[11px] text-slate-400 pl-4">
                              &rarr; {item.subcategory.name}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-xs font-semibold text-slate-800">
                        {item.price !== null && item.price !== undefined ? (
                          <span>
                            ₹{item.price}
                            {item.max_price ? ` - ₹${item.max_price}` : ""}
                            {item.unit ? ` / ${item.unit.short_name || item.unit.name}` : ""}
                          </span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(item)}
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
                          {item.status}
                        </button>
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-500">
                        {item.createdAt || "-"}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/services/${item.id}/edit`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                            title="Edit Service"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-red-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            title="Delete Service"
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
              itemName="services"
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>
    </div>
  );
}
