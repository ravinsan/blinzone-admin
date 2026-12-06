import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Edit, FileText, Plus, Search, Trash2 } from "lucide-react";
import Swal from "sweetalert2";

import Pagination from "@/components/ui/pagination";
import { pageService } from "@/services/pageService";
import type { Page } from "@/types/page";

const perPage = 10;

export default function PageIndex() {
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const filteredPages = pages.filter((page) => {
    const query = search.trim().toLowerCase();
    return !query || page.title.toLowerCase().includes(query) || page.slug.toLowerCase().includes(query);
  });
  const totalPages = Math.max(1, Math.ceil(filteredPages.length / perPage));
  const visiblePages = filteredPages.slice((currentPage - 1) * perPage, currentPage * perPage);

  const loadPages = useCallback(async () => {
    setLoading(true);
    try {
      setPages(await pageService.getAll());
    } catch (error: unknown) {
      console.error("Failed to load pages:", error);
      await Swal.fire({
        title: "Error",
        text: error instanceof Error ? error.message : "Failed to load pages.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const fetchPages = async () => {
      try {
        const result = await pageService.getAll();
        if (active) setPages(result);
      } catch (error: unknown) {
        console.error("Failed to load pages:", error);
        if (active) {
          await Swal.fire({
            title: "Error",
            text: error instanceof Error ? error.message : "Failed to load pages.",
            icon: "error",
            confirmButtonColor: "#2563eb",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void fetchPages();
    return () => {
      active = false;
    };
  }, []);

  const handleToggleStatus = async (page: Page) => {
    const nextStatus = page.status === "Active" ? "Inactive" : "Active";
    const result = await Swal.fire({
      title: "Change page status?",
      text: `Change "${page.title}" status to ${nextStatus.toLowerCase()}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: `Yes, ${nextStatus.toLowerCase()}`,
      cancelButtonText: "Cancel",
      confirmButtonColor: "#2563eb",
      cancelButtonColor: "#64748b",
    });
    if (!result.isConfirmed) return;

    setTogglingId(page.id);
    try {
      await pageService.toggleStatus(page.id);
      setPages((current) =>
        current.map((item) => item.id === page.id ? { ...item, status: nextStatus } : item)
      );
      await Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Page status updated",
        showConfirmButton: false,
        timer: 1500,
      });
    } catch (error: unknown) {
      console.error("Failed to update page status:", error);
      await Swal.fire({
        title: "Error",
        text: error instanceof Error ? error.message : "Failed to update page status.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (page: Page) => {
    const result = await Swal.fire({
      title: "Delete page?",
      text: `Are you sure you want to delete "${page.title}"? This cannot be undone.`,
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
      await pageService.delete(page.id);
      await Swal.fire({
        title: "Deleted",
        text: "Page deleted successfully.",
        icon: "success",
        confirmButtonColor: "#2563eb",
      });
      await loadPages();
    } catch (error: unknown) {
      console.error("Failed to delete page:", error);
      await Swal.fire({
        title: "Error",
        text: error instanceof Error ? error.message : "Failed to delete page.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-slate-500">
            <span>Manage CMS</span><span>/</span><span className="font-medium text-slate-700">Pages</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Pages</h1>
          <p className="mt-1 text-sm text-slate-500">Create and manage CMS pages, content, and status.</p>
        </div>
        <Link to="/pages/create" className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
          <Plus className="h-4 w-4" /> Add Page
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search title or slug..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <p className="text-xs text-slate-500">Total pages: <span className="font-semibold text-slate-700">{filteredPages.length}</span></p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">#</th>
                <th className="px-5 py-4">Page</th>
                <th className="px-5 py-4">Slug</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="px-5 py-12 text-center text-slate-400">Loading pages...</td></tr>
              ) : visiblePages.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center">
                    <FileText className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                    <p className="font-medium text-slate-600">No pages found</p>
                    <p className="mt-1 text-xs text-slate-400">{search ? "Try another search." : "Create your first CMS page."}</p>
                  </td>
                </tr>
              ) : visiblePages.map((page, index) => (
                <tr key={page.id} className="transition hover:bg-slate-50/70">
                  <td className="px-5 py-4 text-xs text-slate-400">{(currentPage - 1) * perPage + index + 1}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {page.image ? (
                        <img src={page.image} alt="" className="h-11 w-14 rounded-lg border border-slate-200 object-cover" />
                      ) : (
                        <div className="flex h-11 w-14 items-center justify-center rounded-lg bg-slate-100 text-slate-400"><FileText className="h-5 w-5" /></div>
                      )}
                      <span className="font-semibold text-slate-800">{page.title}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-500">/{page.slug}</td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      disabled={togglingId === page.id}
                      onClick={() => void handleToggleStatus(page)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition disabled:opacity-50 ${
                        page.status === "Active" ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {togglingId === page.id ? "Updating..." : page.status}
                    </button>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <Link to={`/pages/${page.id}/edit`} title="Edit page" className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"><Edit className="h-4 w-4" /></Link>
                      <button type="button" onClick={() => void handleDelete(page)} title="Delete page" className="rounded-lg p-2 text-red-500 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && filteredPages.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredPages.length}
            perPage={perPage}
            itemName="pages"
            onPageChange={setCurrentPage}
          />
        )}
      </div>
    </div>
  );
}
