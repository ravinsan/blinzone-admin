import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Edit,
  FolderTree,
  Menu as MenuIcon,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

import { menuService } from "@/services/menuService";
import type { Menu } from "@/types/menu";
import Pagination from "@/components/ui/pagination";

export default function MenuIndex() {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [parentMenus, setParentMenus] = useState<Menu[]>([]);
  const [loading, setLoading] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [parentId, setParentId] = useState("All");
  const [status, setStatus] = useState("All");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const perPage = 10;

  // Load parent menus for filter dropdown
  useEffect(() => {
    menuService
      .getParentMenus()
      .then((data) => setParentMenus(data))
      .catch((err) => console.error("Failed to load parent menus:", err));
  }, []);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadMenus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await menuService.getAll({
        search: debouncedSearch.trim() || undefined,
        parent_id: parentId !== "All" ? parentId : undefined,
        status: status !== "All" ? status : undefined,
        page: currentPage,
        per_page: perPage,
      });

      setMenus(res.data);
      setCurrentPage(res.current_page);
      setTotalPages(res.last_page);
      setTotalItems(res.total);
    } catch (error: any) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: error?.message || "Failed to load menus.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, parentId, status, currentPage, perPage]);

  useEffect(() => {
    loadMenus();
  }, [loadMenus]);

  const handleToggleStatus = async (item: Menu) => {
    setTogglingId(item.id);
    try {
      await menuService.toggleStatus(item.id);
      setMenus((current) =>
        current.map((m) =>
          m.id === item.id
            ? { ...m, status: m.status === "Active" ? "Inactive" : "Active" }
            : m
        )
      );
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Menu status updated",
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

  const handleDelete = async (item: Menu) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Do you want to delete menu "${item.name}"?`,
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
      await menuService.delete(item.id);
      Swal.fire({
        title: "Deleted!",
        text: "Menu has been deleted successfully.",
        icon: "success",
        confirmButtonColor: "#2563eb",
      });
      loadMenus();
    } catch (error: any) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: error?.message || "Failed to delete menu.",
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
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
              Manage User
            </span>
            <span className="text-slate-300">/</span>
            <span className="text-xs font-medium text-slate-500">Menus</span>
          </div>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Menu Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Define system menu titles, routes, order, and parent-child navigation.
          </p>
        </div>

        <Link
          to="/menus/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Menu
        </Link>
      </div>

      {/* Main Card */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {/* Filters */}
        <div className="border-b border-slate-200 p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* Search */}
            <div className="relative flex-1 md:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search menu name or url..."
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
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Parent:</span>
                <select
                  value={parentId}
                  onChange={(e) => {
                    setParentId(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                >
                  <option value="All">All Levels</option>
                  <option value="0">Main Menus (Parent)</option>
                  {parentMenus.map((p) => (
                    <option key={p.id} value={String(p.id)}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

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

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4">#</th>
                <th className="px-6 py-4">Menu Name</th>
                <th className="px-6 py-4">Route / URL</th>
                <th className="px-6 py-4">Icon Name</th>
                <th className="px-6 py-4">Parent Menu</th>
                <th className="px-6 py-4">Order</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                      <span>Loading menus...</span>
                    </div>
                  </td>
                </tr>
              ) : menus.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                    <MenuIcon className="mx-auto h-8 w-8 text-slate-300 mb-2 stroke-[1.5]" />
                    <span>No menus found matching your filters.</span>
                  </td>
                </tr>
              ) : (
                menus.map((item, index) => (
                  <tr key={item.id} className="transition hover:bg-slate-50/80">
                    <td className="px-6 py-4 text-xs text-slate-400">
                      {(currentPage - 1) * perPage + index + 1}
                    </td>

                    <td className="px-6 py-4 font-semibold text-slate-800">
                      <div className="flex items-center gap-2">
                        {item.parent_id > 0 ? (
                          <span className="text-slate-300">↳</span>
                        ) : (
                          <FolderTree className="h-4 w-4 text-blue-500 shrink-0" />
                        )}
                        <span>{item.name}</span>
                      </div>
                    </td>

                    <td className="px-6 py-4 font-mono text-xs text-slate-600">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">
                        {item.url}
                      </span>
                    </td>

                    <td className="px-6 py-4 font-mono text-xs text-slate-600">
                      {item.icon_name || "-"}
                    </td>

                    <td className="px-6 py-4 text-xs">
                      {item.parent ? (
                        <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700">
                          {item.parent.name}
                        </span>
                      ) : (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
                          Main Menu
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-xs font-semibold text-slate-700">
                      {item.order_id}
                    </td>

                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(item)}
                        disabled={togglingId === item.id}
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                          item.status === "Active"
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-red-50 text-red-600 hover:bg-red-100"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            item.status === "Active" ? "bg-emerald-500" : "bg-red-500"
                          }`}
                        />
                        {togglingId === item.id ? "Updating..." : item.status}
                      </button>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/menus/${item.id}/edit`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-blue-600 transition"
                          title="Edit Menu"
                        >
                          <Edit className="h-4 w-4" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                          title="Delete Menu"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalItems > 0 && (
          <div className="border-t border-slate-200 px-6 py-4">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              from={(currentPage - 1) * perPage + 1}
              to={Math.min(currentPage * perPage, totalItems)}
              perPage={perPage}
              onPageChange={(page) => setCurrentPage(page)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
