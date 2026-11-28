import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Swal from "sweetalert2";
import {
  ChevronRight,
  Edit,
  Eye,
  FolderTree,
  Image as ImageIcon,
  Plus,
  Search,
  Tag,
  Trash2,
  X,
} from "lucide-react";

import { subCategoryService } from "../../services/subCategoryService";
import type { SubCategory } from "../../types/subcategory";
import Pagination from "../../components/ui/pagination";
import AsyncSelect from "../../components/ui/async-select";

export default function SubCategoryIndex() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  // Filter states
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [parentId, setParentId] = useState<string>(searchParams.get("parent_id") || "All");
  const [selectedParentOption, setSelectedParentOption] = useState<{ id: number; name: string } | null>(null);
  const [status, setStatus] = useState("All");

  // Lightbox Preview Modal
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [from, setFrom] = useState<number | null>(null);
  const [to, setTo] = useState<number | null>(null);
  const [perPage, setPerPage] = useState(10);

  // Load parent categories once to resolve initial selected option if parent_id query param exists
  useEffect(() => {
    const queryParent = searchParams.get("parent_id");
    if (queryParent && queryParent !== "All") {
      subCategoryService
        .getParentCategories()
        .then((data) => {
          const match = data.find((p) => String(p.id) === String(queryParent));
          if (match) setSelectedParentOption(match);
        })
        .catch((err) => console.error("Failed to load parent categories:", err));
    }
  }, [searchParams]);

  // Debounce search input (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Load subcategories
  const loadSubCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await subCategoryService.getAll({
        search: debouncedSearch.trim() || undefined,
        parent_id: parentId !== "All" ? parentId : undefined,
        status: status !== "All" ? status : undefined,
        page: currentPage,
        per_page: perPage,
      });

      setSubCategories(res.data || []);
      setCurrentPage(res.current_page || 1);
      setTotalPages(res.last_page || 1);
      setTotalItems(res.total || 0);
      setFrom(res.from || 0);
      setTo(res.to || 0);
      setPerPage(res.per_page || 10);
    } catch (error) {
      console.error("Failed to load subcategories:", error);
      setSubCategories([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, parentId, status, currentPage, perPage]);

  useEffect(() => {
    loadSubCategories();
  }, [loadSubCategories]);

  // Handle parent filter change
  const handleParentFilterChange = (idVal: string) => {
    setParentId(idVal || "All");
    setCurrentPage(1);
    setSearchParams(idVal && idVal !== "All" ? { parent_id: idVal } : {});
  };

  const loadParentOptions = useCallback(
    (query: string, pageNum: number) => subCategoryService.getParentOptions(query, pageNum),
    []
  );

  // Toggle status
  const handleToggleStatus = async (item: SubCategory) => {
    setTogglingId(item.id);
    try {
      await subCategoryService.toggleStatus(item.id);
      setSubCategories((current) =>
        current.map((s) =>
          s.id === item.id
            ? { ...s, status: s.status === "Active" ? "Inactive" : "Active" }
            : s
        )
      );
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Status updated",
        showConfirmButton: false,
        timer: 1500,
      });
    } catch (error: any) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: error?.message || "Failed to toggle status.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    } finally {
      setTogglingId(null);
    }
  };

  // Delete subcategory
  const handleDelete = async (item: SubCategory) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Do you want to delete subcategory "${item.name}"? This cannot be undone.`,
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
      await subCategoryService.delete(item.id);
      Swal.fire({
        title: "Deleted!",
        text: "Subcategory has been deleted successfully.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      });
      loadSubCategories();
    } catch (error: any) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: error?.message || "Failed to delete subcategory.",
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
            <span>Master</span>
            <ChevronRight className="h-4 w-4" />
            <Link to="/categories" className="hover:text-slate-700">
              Categories
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="font-medium text-slate-700">Sub Categories</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            Sub Categories
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage secondary service groupings nested within main parent categories.
          </p>
        </div>

        <Link
          to={`/sub-categories/create${parentId !== "All" ? `?parent_id=${parentId}` : ""}`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-emerald-600 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Sub Category
        </Link>
      </div>

      {/* Main Card */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Filter Bar */}
        <div className="border-b border-slate-200 p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* Search */}
            <div className="relative flex-1 md:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search subcategory by name..."
                className="w-full rounded-xl border border-slate-200 pl-9 pr-4 py-2 text-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Filter Dropdowns */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Parent Category Filter */}
              <div className="flex items-center gap-2 min-w-[220px]">
                <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">Parent:</span>
                <AsyncSelect
                  value={parentId}
                  onChange={(val, opt) => {
                    handleParentFilterChange(val);
                    setSelectedParentOption(opt?.data || null);
                  }}
                  loadOptions={loadParentOptions}
                  allOptionLabel="All Categories"
                  placeholder="All Categories"
                  searchPlaceholder="Filter category..."
                  prefixIcon={<FolderTree className="h-3.5 w-3.5" />}
                  triggerClassName="h-9 text-xs py-1.5"
                  initialSelectedOption={
                    selectedParentOption
                      ? {
                          value: String(selectedParentOption.id),
                          label: selectedParentOption.name,
                          data: selectedParentOption,
                        }
                      : null
                  }
                />
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Status:</span>
                <select
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Subcategories Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="border-b border-slate-100 bg-slate-50/75 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4 text-center">#</th>
                <th className="px-6 py-4">Image</th>
                <th className="px-6 py-4">Sub Category Name</th>
                <th className="px-6 py-4">Parent Category</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Created Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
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
                      <div className="h-10 w-10 rounded-xl bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-32 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-6 w-24 rounded-full bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-40 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-6 w-16 rounded-full bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-20 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="ml-auto h-8 w-16 rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : subCategories.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <div className="mx-auto max-w-sm text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                        <FolderTree className="h-6 w-6" />
                      </div>
                      <h3 className="mt-4 font-semibold text-slate-800">
                        No Sub Categories Found
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {debouncedSearch || parentId !== "All" || status !== "All"
                          ? "No subcategories match your active search and filter criteria."
                          : "Get started by adding subcategories under your main categories."}
                      </p>
                      <div className="mt-5">
                        <Link
                          to={`/sub-categories/create${parentId !== "All" ? `?parent_id=${parentId}` : ""}`}
                          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                          Add Sub Category
                        </Link>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                subCategories.map((item, index) => {
                  const serialNumber = (currentPage - 1) * perPage + index + 1;
                  const isActive = item.status === "Active";

                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-slate-50/50"
                    >
                      <td className="px-6 py-4 text-center font-medium text-slate-400">
                        {serialNumber}
                      </td>

                      <td className="px-6 py-4">
                        {item.image ? (
                          <div
                            onClick={() =>
                              setPreviewImage({ url: item.image!, title: item.name })
                            }
                            className="group relative h-10 w-10 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 cursor-pointer"
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full object-cover transition group-hover:scale-105"
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-slate-900/40 opacity-0 transition group-hover:opacity-100">
                              <Eye className="h-3.5 w-3.5 text-white" />
                            </div>
                          </div>
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-slate-400">
                            <ImageIcon className="h-4 w-4" />
                          </div>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-800">
                          {item.name}
                        </div>
                        <code className="text-xs text-slate-400">
                          {item.slug}
                        </code>
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-100">
                          <Tag className="h-3 w-3 text-blue-500" />
                          {item.parent?.name || `Category #${item.parent_id}`}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-500 max-w-xs truncate">
                        {item.description || "-"}
                      </td>

                      <td className="px-6 py-4">
                        <button
                          type="button"
                          disabled={togglingId === item.id}
                          onClick={() => handleToggleStatus(item)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition cursor-pointer disabled:opacity-50 ${
                            isActive
                              ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "bg-red-50 text-red-700 hover:bg-red-100"
                          }`}
                          title="Click to toggle status"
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
                        {item.createdAt}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/sub-categories/${item.id}/edit`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                            title="Edit Sub Category"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-red-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            title="Delete Sub Category"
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
              itemName="sub categories"
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>

      {/* Lightbox Image Preview Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-xl overflow-hidden rounded-2xl bg-white p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <h3 className="font-semibold text-slate-800">
                {previewImage.title}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={previewImage.url}
              alt={previewImage.title}
              className="max-h-[60vh] w-auto max-w-full rounded-xl object-contain mx-auto"
            />
          </div>
        </div>
      )}
    </div>
  );
}
