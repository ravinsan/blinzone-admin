import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { categoryService, type CategoryItem } from "@/services/categoryService";
import AsyncSelect, { type AsyncOption } from "@/components/ui/async-select";
import Pagination from "@/components/ui/pagination";

import {
  ArrowDown,
  ArrowUp,
  ChevronRight,
  Edit,
  Filter,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

type SortKey =
  | "id"
  | "name"
  | "slug"
  | "parent"
  | "order_no"
  | "status"
  | "createdAt";

type SortDirection = "asc" | "desc";

export default function CategoryIndex() {
  const navigate = useNavigate();

  // =========================================================
  // STATES
  // =========================================================

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [parent, setParent] = useState("All");
  const [showFilters, setShowFilters] = useState(false);

  // Pagination states from backend
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [from, setFrom] = useState<number | null>(null);
  const [to, setTo] = useState<number | null>(null);

  const [sortKey, setSortKey] = useState<SortKey>("id");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  // Load parent category options on demand with search and pagination
  const loadParentOptions = useCallback(
    async (query: string, pageNum: number) => {
      const res = await categoryService.getAll({
        parent_id: 0,
        search: query.trim() || undefined,
        page: pageNum,
        per_page: 20,
      });

      const fetchedOptions: AsyncOption[] = (res.data || []).map((category) => ({
        value: String(category.id),
        label: category.name,
        subLabel: category.status === "Inactive" ? "Inactive" : undefined,
        data: category,
      }));

      const normalizedQuery = query.trim().toLowerCase();
      const includeMainOption =
        pageNum === 1 &&
        (!normalizedQuery ||
          "main category".includes(normalizedQuery) ||
          normalizedQuery.includes("#"));

      const options: AsyncOption[] = includeMainOption
        ? [{ value: "0", label: "Main Category (#)" }, ...fetchedOptions]
        : fetchedOptions;

      return {
        options,
        hasMore: (res.current_page || 1) < (res.last_page || 1),
      };
    },
    []
  );

  // Fetch categories from API with pagination
  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const searchTerm = search.trim();
      const showParentCategories = searchTerm === "#";

      if (parent === "All" && searchTerm && !showParentCategories) {
        const matchingParents = (await categoryService.getParentCategories())
          .filter((category) =>
            category.name.toLowerCase().includes(searchTerm.toLowerCase())
          );

        if (matchingParents.length > 0) {
          const categoryGroups = await Promise.all(
            matchingParents.map(async (parentCategory) => {
              const [parentItem, children] = await Promise.all([
                categoryService.getById(parentCategory.id),
                categoryService.getSubCategories(parentCategory.id),
              ]);
              return [
                ...(parentItem ? [parentItem] : []),
                ...children.map((child) => ({
                  ...child,
                  parent: parentCategory.name,
                })),
              ];
            })
          );
          const uniqueCategories = Array.from(
            new Map(categoryGroups.flat().map((category) => [category.id, category])).values()
          );
          const results = uniqueCategories.filter(
            (category) => status === "All" || category.status === status
          );

          setCategories(results);
          setCurrentPage(1);
          setTotalPages(1);
          setTotalItems(results.length);
          setFrom(results.length > 0 ? 1 : null);
          setTo(results.length > 0 ? results.length : null);
          return;
        }
      }

      const res = await categoryService.getAll({
        page: currentPage,
        search: showParentCategories ? undefined : searchTerm || undefined,
        parent_id:
          parent !== "All"
            ? parent
            : showParentCategories
              ? 0
              : undefined,
        status: status !== "All" ? status : undefined,
      });

      setCategories(res.data || []);
      setCurrentPage(res.current_page || 1);
      setTotalPages(res.last_page || 1);
      setTotalItems(res.total || 0);
      setFrom(res.from ?? null);
      setTo(res.to ?? null);
    } catch (error) {
      console.error("Failed to load categories:", error);
    } finally {
      setLoading(false);
    }
  }, [currentPage, search, status, parent]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  // =========================================================
  // SORT (CURRENT PAGE)
  // =========================================================

  const displayedCategories = useMemo(() => {
    const data = [...categories];

    data.sort((a, b) => {
      let valueA: string | number = a[sortKey] ?? "";
      let valueB: string | number = b[sortKey] ?? "";

      if (typeof valueA === "string") {
        valueA = valueA.toLowerCase();
      }
      if (typeof valueB === "string") {
        valueB = valueB.toLowerCase();
      }

      if (valueA < valueB) {
        return sortDirection === "asc" ? -1 : 1;
      }
      if (valueA > valueB) {
        return sortDirection === "asc" ? 1 : -1;
      }
      return 0;
    });

    return data;
  }, [categories, sortKey, sortDirection]);

  // =========================================================
  // SEARCH
  // =========================================================

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  // =========================================================
  // STATUS FILTER
  // =========================================================

  const handleStatusFilter = (value: string) => {
    setStatus(value);
    setCurrentPage(1);
  };

  // =========================================================
  // PARENT FILTER
  // =========================================================

  const handleParentFilter = (value: string) => {
    setParent(value);
    setCurrentPage(1);
  };

  // =========================================================
  // CLEAR FILTERS
  // =========================================================

  const clearFilters = () => {
    setSearch("");
    setStatus("All");
    setParent("All");
    setCurrentPage(1);
  };

  // =========================================================
  // SORT
  // =========================================================

  const handleSort = (
    key: SortKey
  ) => {
    if (sortKey === key) {
      setSortDirection(
        (current) =>
          current === "asc"
            ? "desc"
            : "asc"
      );
    } else {
      setSortKey(key);
      setSortDirection("asc");
    }

    setCurrentPage(1);
  };

  // =========================================================
  // SORT ICON
  // =========================================================

  const SortIcon = ({
    column,
  }: {
    column: SortKey;
  }) => {
    if (sortKey !== column) {
      return (
        <span className="text-slate-300">
          ↕
        </span>
      );
    }

    return sortDirection === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-blue-600" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-blue-600" />
    );
  };

  // =========================================================
  // CHANGE STATUS
  // =========================================================

  const handleStatusChange = async (category: CategoryItem) => {
    const newStatus =
      category.status === "Active"
        ? "Inactive"
        : "Active";

    const result = await Swal.fire({
      title: "Change Status?",
      text: `Do you want to change "${category.name}" status from ${category.status} to ${newStatus}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: `Yes, Make ${newStatus}`,
      cancelButtonText: "Cancel",
      reverseButtons: true,
      confirmButtonColor: "#2563eb",
      cancelButtonColor: "#64748b",
    });

    if (!result.isConfirmed) {
      return;
    }

    try {
      await categoryService.toggleStatus(category.id);
      await loadCategories();
      Swal.fire({
        title: "Status Updated!",
        text: `${category.name} is now ${newStatus}.`,
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      });
    } catch (error) {
      console.error(error);
    }
  };

  // =========================================================
  // DELETE
  // =========================================================

  const handleDelete = async (category: CategoryItem) => {
    const result = await Swal.fire({
      title: "Delete Category?",
      text: `Are you sure you want to delete "${category.name}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      reverseButtons: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
    });

    if (!result.isConfirmed) {
      return;
    }

    try {
      await categoryService.delete(category.id);
      await loadCategories();
      Swal.fire({
        title: "Deleted!",
        text: "Category has been deleted successfully.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      });
    } catch (error) {
      console.error(error);
    }
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div className="space-y-6">

      {/* =====================================================
          PAGE HEADER
      ====================================================== */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-slate-500">
            <span>Master</span>

            <ChevronRight className="h-4 w-4" />

            <span className="font-medium text-slate-700">
              Category
            </span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            All Categories
          </h1>
        </div>

        <Link
          to="/categories/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-orange-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-orange-800 cursor-pointer"
        >
          <Plus className="h-4 w-4" />

          Add Category
        </Link>
      </div>

      {/* =====================================================
          MAIN CARD
      ====================================================== */}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* ===================================================
            SEARCH / FILTER
        ==================================================== */}

        <div className="border-b border-slate-200 p-4">

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">

            {/* Search */}

            <div className="relative w-full lg:max-w-md">

              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  handleSearch(
                    event.target.value
                  )
                }
                placeholder="Search category..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />

              {search && (
                <button
                  type="button"
                  onClick={() =>
                    handleSearch("")
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Filter Buttons */}

            <div className="flex items-center gap-2">

              <button
                type="button"
                onClick={() =>
                  setShowFilters(
                    (current) => !current
                  )
                }
                className={`
                  inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition cursor-pointer

                  ${
                    showFilters ||
                    status !== "All" ||
                    parent !== "All"
                      ? "border-blue-200 bg-blue-50 text-blue-600"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }
                `}
              >
                <Filter className="h-4 w-4" />

                Filter

                {(status !== "All" ||
                  parent !== "All") && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
                    {(status !== "All"
                      ? 1
                      : 0) +
                      (parent !== "All"
                        ? 1
                        : 0)}
                  </span>
                )}
              </button>

              {(search ||
                status !== "All" ||
                parent !== "All") && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-4 w-4" />

                  Clear
                </button>
              )}
            </div>
          </div>

          {/* =================================================
              FILTER AREA
          ================================================== */}

          {showFilters && (
            <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-3">

              {/* Status Filter */}

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Status
                </label>

                <select
                  value={status}
                  onChange={(event) =>
                    handleStatusFilter(
                      event.target.value
                    )
                  }
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="All">
                    All Status
                  </option>

                  <option value="Active">
                    Active
                  </option>

                  <option value="Inactive">
                    Inactive
                  </option>
                </select>
              </div>

              {/* Parent Filter */}

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Parent Category
                </label>

                <AsyncSelect
                  value={parent === "All" ? "" : parent}
                  onChange={(value) => handleParentFilter(value || "All")}
                  loadOptions={loadParentOptions}
                  allOptionLabel="All Parent Categories"
                  placeholder="All Parent Categories"
                  searchPlaceholder="Search parent category..."
                  isClearable
                />
              </div>
            </div>
          )}
        </div>

        {/* ===================================================
            DESKTOP TABLE
        ==================================================== */}

        <div className="hidden overflow-x-auto md:block">

          <table className="w-full min-w-[1100px] text-left">

            {/* TABLE HEAD */}

            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">

                {/* # */}

                <th className="w-16 px-5 py-4">
                  <button
                    type="button"
                    onClick={() =>
                      handleSort("id")
                    }
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-blue-600 cursor-pointer"
                  >
                    #

                    <SortIcon column="id" />
                  </button>
                </th>

                {/* CATEGORY */}

                <th className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() =>
                      handleSort("name")
                    }
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-blue-600 cursor-pointer"
                  >
                    Category

                    <SortIcon column="name" />
                  </button>
                </th>

                {/* SLUG */}

                <th className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() =>
                      handleSort("slug")
                    }
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-blue-600 cursor-pointer"
                  >
                    Slug

                    <SortIcon column="slug" />
                  </button>
                </th>

                {/* PARENT */}

                <th className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() =>
                      handleSort("parent")
                    }
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-blue-600 cursor-pointer"
                  >
                    Parent

                    <SortIcon column="parent" />
                  </button>
                </th>

                {/* ORDER NO */}

                <th className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() =>
                      handleSort("order_no")
                    }
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-blue-600 cursor-pointer"
                  >
                    Order No

                    <SortIcon column="order_no" />
                  </button>
                </th>

                {/* STATUS */}

                <th className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() =>
                      handleSort("status")
                    }
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-blue-600 cursor-pointer"
                  >
                    Status

                    <SortIcon column="status" />
                  </button>
                </th>

                {/* CREATED */}

                <th className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() =>
                      handleSort("createdAt")
                    }
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-blue-600 cursor-pointer"
                  >
                    Created

                    <SortIcon column="createdAt" />
                  </button>
                </th>

                {/* ACTION */}

                <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Action
                </th>
              </tr>
            </thead>

            {/* TABLE BODY */}
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-sm text-slate-500">
                    Loading categories...
                  </td>
                </tr>
              ) : displayedCategories.length > 0 ? (
                displayedCategories.map((category, index) => {
                  const displayIndex = (from ?? 1) + index;
                  return (
                    <tr
                      key={category.id}
                      className="group transition hover:bg-blue-50/40"
                    >
                      {/* # */}
                      <td className="px-5 py-4 text-sm font-medium text-slate-400">
                        {displayIndex}
                      </td>

                      {/* CATEGORY */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={category.image || "/category-placeholder.svg"}
                            alt={category.name}
                            onError={(event) => {
                              event.currentTarget.onerror = null;
                              event.currentTarget.src = "/category-placeholder.svg";
                            }}
                            className="h-10 w-10 flex-shrink-0 rounded-xl object-cover border border-slate-200"
                          />
                          <div>
                            <p className="font-semibold text-slate-800">
                              {category.name}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* SLUG */}
                      <td className="px-5 py-4">
                        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">
                          {category.slug}
                        </span>
                      </td>

                      {/* PARENT */}
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {category.parent === "Main Category" ? "#" : category.parent}
                      </td>

                      {/* ORDER NO */}
                      <td className="px-5 py-4 text-sm font-medium text-slate-600">
                        {category.order_no ?? "-"}
                      </td>

                      {/* STATUS */}
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(category)}
                          title="Click to change status"
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition hover:opacity-80 cursor-pointer ${
                            category.status === "Active"
                              ? "bg-emerald-50 text-emerald-600"
                              : "bg-red-50 text-red-500"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              category.status === "Active"
                                ? "bg-emerald-500"
                                : "bg-red-500"
                            }`}
                          />
                          {category.status}
                        </button>
                      </td>

                      {/* CREATED */}
                      <td className="px-5 py-4 text-sm text-slate-500">
                        {category.createdAt}
                      </td>

                      {/* ACTION */}
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          {/* EDIT */}
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/categories/${category.id}/edit`)
                            }
                            title="Edit Category"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                          >
                            <Edit className="h-4 w-4" />
                          </button>

                          {/* DELETE */}
                          <button
                            type="button"
                            onClick={() => handleDelete(category)}
                            title="Delete Category"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="px-5 py-16 text-center">
                    <div className="mx-auto max-w-sm">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                        <Search className="h-5 w-5 text-slate-400" />
                      </div>

                      <h3 className="mt-4 text-sm font-semibold text-slate-700">
                        No categories found
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        Try changing your search or filter.
                      </p>

                      <button
                        type="button"
                        onClick={clearFilters}
                        className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                      >
                        Clear filters
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* ===================================================
            MOBILE VIEW
        ==================================================== */}

        <div className="divide-y divide-slate-100 md:hidden">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Loading categories...
            </div>
          ) : displayedCategories.length > 0 ? (
            displayedCategories.map((category, index) => {
              const displayIndex = (from ?? 1) + index;
              return (
                <div key={category.id} className="p-4">
                  {/* TOP */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-400">
                        #{displayIndex}
                      </p>

                      <h3 className="mt-1 font-semibold text-slate-800">
                        {category.name}
                      </h3>

                      <p className="mt-1 text-xs text-slate-400">
                        {category.slug}
                      </p>
                    </div>

                    {/* MOBILE STATUS */}
                    <button
                      type="button"
                      onClick={() => handleStatusChange(category)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                        category.status === "Active"
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-red-50 text-red-500"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          category.status === "Active"
                            ? "bg-emerald-500"
                            : "bg-red-500"
                        }`}
                      />
                      {category.status}
                    </button>
                  </div>

                  {/* DETAILS */}
                  <div className="mt-4 space-y-3 text-sm">
                    <div className="flex justify-between gap-4">
                      <span className="text-slate-400">Parent</span>
                      <span className="font-medium text-slate-600">
                        {category.parent === "Main Category" ? "#" : category.parent}
                      </span>
                    </div>

                    <div className="flex justify-between gap-4">
                      <span className="text-slate-400">Created</span>
                      <span className="font-medium text-slate-600">
                        {category.createdAt}
                      </span>
                    </div>
                  </div>

                  {/* MOBILE ACTION */}
                  <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/categories/${category.id}/edit`)
                      }
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                    >
                      <Edit className="h-4 w-4" />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(category)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="px-5 py-16 text-center">
              <Search className="mx-auto h-6 w-6 text-slate-400" />
              <h3 className="mt-4 text-sm font-semibold text-slate-700">
                No categories found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try changing your search or filter.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 text-sm font-semibold text-blue-600 cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        {/* ===================================================
            PAGINATION
        ==================================================== */}

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          from={from}
          to={to}
          itemName="categories"
          onPageChange={(page) => setCurrentPage(page)}
        />
      </div>
    </div>
  );
}