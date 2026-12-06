import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  ChevronRight,
  Edit,
  Globe,
  Plus,
  Search,
  Tag,
  Trash2,
  X,
} from "lucide-react";

import {
  getSeoPageTypeLabel,
  seoService,
} from "@/services/seoService";
import type { SeoPage } from "@/types/seo";
import Pagination from "@/components/ui/pagination";

export default function SeoPageIndex() {
  const [seoPages, setSeoPages] = useState<SeoPage[]>([]);
  const [loading, setLoading] = useState(false);

  // Search by exact slug (backend `search_term`)
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [from, setFrom] = useState<number | null>(null);
  const [to, setTo] = useState<number | null>(null);
  const [perPage, setPerPage] = useState(10);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const loadSeoPages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await seoService.getAll({
        search_term: debouncedSearch.trim() || undefined,
        page: currentPage,
      });

      setSeoPages(res.data || []);
      setCurrentPage(res.current_page || 1);
      setTotalPages(res.last_page || 1);
      setTotalItems(res.total || 0);
      setFrom(res.from ?? 0);
      setTo(res.to ?? 0);
      setPerPage(res.per_page || 10);
    } catch (error) {
      console.error("Failed to load SEO pages:", error);
      setSeoPages([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, currentPage]);

  useEffect(() => {
    loadSeoPages();
  }, [loadSeoPages]);

  const handleDelete = async (item: SeoPage) => {
    const targetName =
      item.page_details?.name ||
      item.page_details?.title ||
      `#${item.page_id}`;

    const result = await Swal.fire({
      title: "Delete SEO Entry?",
      text: `Are you sure you want to delete SEO metadata for "${targetName}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "Cancel",
      reverseButtons: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
    });

    if (!result.isConfirmed) return;

    try {
      await seoService.delete(item.id);
      await Swal.fire({
        title: "Deleted!",
        text: "SEO metadata deleted successfully.",
        icon: "success",
        confirmButtonColor: "#2563eb",
      });
      loadSeoPages();
    } catch (error: any) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: error?.message || "Failed to delete SEO entry.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    }
  };

  const getTypeBadgeStyle = (type: number) => {
    if (type === 1) {
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    }
    if (type === 2) {
      return "bg-blue-50 text-blue-700 border-blue-200";
    }
    return "bg-amber-50 text-amber-700 border-amber-200";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-slate-500">
            <span>Manage CMS</span>
            <ChevronRight className="h-4 w-4" />
            <span className="font-medium text-slate-700">SEO Pages</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">SEO Pages</h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage meta titles, keywords, and descriptions for content pages, subcategories, and services.
          </p>
        </div>

        <Link
          to="/seo-pages/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-emerald-600 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add SEO Page
        </Link>
      </div>

      {/* Main Card */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Search Bar */}
        <div className="border-b border-slate-200 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by exact slug (e.g. peb-shed-construction)..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="text-xs text-slate-500">
              Total Records:{" "}
              <span className="font-semibold text-slate-700">{totalItems}</span>
            </div>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="border-b border-slate-100 bg-slate-50/75 text-xs uppercase text-slate-500">
              <tr>
                <th className="w-16 px-6 py-4 text-center font-semibold">#</th>
                <th className="px-6 py-4 font-semibold text-slate-700">
                  Target Page
                </th>
                <th className="px-6 py-4 font-semibold text-slate-700">
                  Page Type
                </th>
                <th className="px-6 py-4 font-semibold text-slate-700">
                  Meta Title
                </th>
                <th className="px-6 py-4 font-semibold text-slate-700">
                  Keywords
                </th>
                <th className="px-6 py-4 font-semibold text-slate-700">
                  Meta Description
                </th>
                <th className="px-6 py-4 text-right font-semibold text-slate-700">
                  Actions
                </th>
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
                      <div className="h-6 w-24 rounded-full bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-36 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-28 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-44 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="ml-auto h-8 w-16 rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : seoPages.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="mx-auto max-w-sm">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                        <Globe className="h-6 w-6" />
                      </div>
                      <h3 className="mt-4 text-sm font-semibold text-slate-800">
                        No SEO pages found
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {debouncedSearch
                          ? "No active page, subcategory, or service matched that exact slug."
                          : "Create SEO metadata for your subcategories, services, or content pages."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                seoPages.map((item, index) => {
                  const serial = (currentPage - 1) * perPage + index + 1;
                  const targetTitle =
                    item.page_details?.name ||
                    item.page_details?.title ||
                    `Page #${item.page_id}`;
                  const targetSlug = item.page_details?.slug;

                  return (
                    <tr
                      key={item.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4 text-center text-xs font-semibold text-slate-400">
                        {serial}
                      </td>

                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">
                          {targetTitle}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {targetSlug ? `/${targetSlug}` : `Page ID: #${item.page_id}`}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${getTypeBadgeStyle(
                            item.page_type
                          )}`}
                        >
                          <Tag className="h-3 w-3" />
                          {getSeoPageTypeLabel(item.page_type)}
                        </span>
                      </td>

                      <td className="max-w-[200px] px-6 py-4">
                        {item.meta_title ? (
                          <p
                            className="truncate font-medium text-slate-800"
                            title={item.meta_title}
                          >
                            {item.meta_title}
                          </p>
                        ) : (
                          <span className="inline-flex rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                            Not configured
                          </span>
                        )}
                      </td>

                      <td className="max-w-[180px] px-6 py-4">
                        <p
                          className="truncate text-xs text-slate-500"
                          title={item.meta_keyword || ""}
                        >
                          {item.meta_keyword || "-"}
                        </p>
                      </td>

                      <td className="max-w-[220px] px-6 py-4">
                        <p
                          className="truncate text-xs text-slate-500"
                          title={item.meta_description || ""}
                        >
                          {item.meta_description || "-"}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/seo-pages/${item.id}/edit`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                            title="Edit SEO"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-red-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            title="Delete SEO"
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

        {/* Mobile Cards */}
        <div className="divide-y divide-slate-100 md:hidden">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Loading SEO pages...
            </div>
          ) : seoPages.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No SEO pages found.
            </div>
          ) : (
            seoPages.map((item) => {
              const targetTitle =
                item.page_details?.name ||
                item.page_details?.title ||
                `Page #${item.page_id}`;

              return (
                <div key={item.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-slate-800">
                        {targetTitle}
                      </p>
                      {item.page_details?.slug && (
                        <p className="text-xs text-slate-400">
                          /{item.page_details.slug}
                        </p>
                      )}
                    </div>
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getTypeBadgeStyle(
                        item.page_type
                      )}`}
                    >
                      {getSeoPageTypeLabel(item.page_type)}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs text-slate-600">
                    <p>
                      <span className="font-medium text-slate-500">Title:</span>{" "}
                      {item.meta_title || "Not configured"}
                    </p>
                    <p>
                      <span className="font-medium text-slate-500">Keywords:</span>{" "}
                      {item.meta_keyword || "-"}
                    </p>
                    <p className="line-clamp-2">
                      <span className="font-medium text-slate-500">
                        Description:
                      </span>{" "}
                      {item.meta_description || "-"}
                    </p>
                  </div>

                  <div className="flex gap-2 border-t border-slate-100 pt-3">
                    <Link
                      to={`/seo-pages/${item.id}/edit`}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-2 text-xs font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-600"
                    >
                      <Edit className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-2 text-xs font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              );
            })
          )}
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
              itemName="SEO pages"
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>
    </div>
  );
}
