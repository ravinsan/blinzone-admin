import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { categoryService } from "../../services/categoryService";

import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Edit,
  Filter,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

type Category = {
  id: number;
  name: string;
  slug: string;
  parent: string;
  image?: string | null;
  description: string;
  status: "Active" | "Inactive";
  createdAt: string;
};

type SortKey =
  | "id"
  | "name"
  | "slug"
  | "parent"
  | "description"
  | "status"
  | "createdAt";

type SortDirection = "asc" | "desc";

const ITEMS_PER_PAGE = 5;

export default function CategoryIndex() {
  const navigate = useNavigate();

  // =========================================================
  // STATES
  // =========================================================

  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    categoryService.getAll().then((data) => {
      setCategories(data || []);
    });
  }, []);

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("All");

  const [parent, setParent] = useState("All");

  const [showFilters, setShowFilters] =
    useState(false);

  const [currentPage, setCurrentPage] =
    useState(1);

  const [sortKey, setSortKey] =
    useState<SortKey>("id");

  const [sortDirection, setSortDirection] =
    useState<SortDirection>("asc");

  // =========================================================
  // PARENT CATEGORY OPTIONS
  // =========================================================

  const parentOptions = useMemo(() => {
    const parents = categories.map(
      (category) => category.parent
    );

    return Array.from(new Set(parents));
  }, [categories]);

  // =========================================================
  // FILTER
  // =========================================================

  const filteredCategories = useMemo(() => {
    const searchValue =
      search.trim().toLowerCase();

    return categories.filter((category) => {
      const matchesSearch =
        searchValue === "" ||
        category.name
          .toLowerCase()
          .includes(searchValue) ||
        category.slug
          .toLowerCase()
          .includes(searchValue) ||
        category.description
          .toLowerCase()
          .includes(searchValue);

      const matchesStatus =
        status === "All" ||
        category.status === status;

      const matchesParent =
        parent === "All" ||
        category.parent === parent;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesParent
      );
    });
  }, [
    categories,
    search,
    status,
    parent,
  ]);

  // =========================================================
  // SORT
  // =========================================================

  const sortedCategories = useMemo(() => {
    const data = [...filteredCategories];

    data.sort((a, b) => {
      let valueA: string | number =
        a[sortKey];

      let valueB: string | number =
        b[sortKey];

      if (typeof valueA === "string") {
        valueA = valueA.toLowerCase();
      }

      if (typeof valueB === "string") {
        valueB = valueB.toLowerCase();
      }

      if (valueA < valueB) {
        return sortDirection === "asc"
          ? -1
          : 1;
      }

      if (valueA > valueB) {
        return sortDirection === "asc"
          ? 1
          : -1;
      }

      return 0;
    });

    return data;
  }, [
    filteredCategories,
    sortKey,
    sortDirection,
  ]);

  // =========================================================
  // PAGINATION
  // =========================================================

  const totalPages = Math.ceil(
    sortedCategories.length /
      ITEMS_PER_PAGE
  );

  const safeCurrentPage =
    totalPages === 0
      ? 1
      : Math.min(
          currentPage,
          totalPages
        );

  const startIndex =
    (safeCurrentPage - 1) *
    ITEMS_PER_PAGE;

  const endIndex =
    startIndex + ITEMS_PER_PAGE;

  const paginatedCategories =
    sortedCategories.slice(
      startIndex,
      endIndex
    );

  const startRecord =
    sortedCategories.length === 0
      ? 0
      : startIndex + 1;

  const endRecord = Math.min(
    endIndex,
    sortedCategories.length
  );

  // =========================================================
  // PAGE NUMBERS
  // =========================================================

  const pageNumbers = Array.from(
    { length: totalPages },
    (_, index) => index + 1
  );

  // =========================================================
  // SEARCH
  // =========================================================

  const handleSearch = (
    value: string
  ) => {
    setSearch(value);
    setCurrentPage(1);
  };

  // =========================================================
  // STATUS FILTER
  // =========================================================

  const handleStatusFilter = (
    value: string
  ) => {
    setStatus(value);
    setCurrentPage(1);
  };

  // =========================================================
  // PARENT FILTER
  // =========================================================

  const handleParentFilter = (
    value: string
  ) => {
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

  const handleStatusChange = async (
    category: Category
  ) => {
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
    } catch (error) {
      console.error(error);
    }

    setCategories((current) =>
      current.map((item) =>
        item.id === category.id
          ? {
              ...item,
              status: newStatus,
            }
          : item
      )
    );

    Swal.fire({
      title: "Status Updated!",
      text: `${category.name} is now ${newStatus}.`,
      icon: "success",
      confirmButtonText: "OK",
      confirmButtonColor: "#2563eb",
    });
  };

  // =========================================================
  // DELETE
  // =========================================================

  const handleDelete = async (
    category: Category
  ) => {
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
    } catch (error) {
      console.error(error);
    }

    setCategories((current) =>
      current.filter(
        (item) =>
          item.id !== category.id
      )
    );

    Swal.fire({
      title: "Deleted!",
      text: "Category has been deleted successfully.",
      icon: "success",
      confirmButtonText: "OK",
      confirmButtonColor: "#2563eb",
    });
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

          <p className="mt-1 text-sm text-slate-500">
            Manage all service categories from here.
          </p>
        </div>

        <Link
          to="/categories/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-emerald-600"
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
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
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
                  inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition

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
                  className="inline-flex h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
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

                <select
                  value={parent}
                  onChange={(event) =>
                    handleParentFilter(
                      event.target.value
                    )
                  }
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="All">
                    All Parent Categories
                  </option>

                  {parentOptions.map(
                    (parentName) => (
                      <option
                        key={parentName}
                        value={parentName}
                      >
                        {parentName}
                      </option>
                    )
                  )}
                </select>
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
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-blue-600"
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
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-blue-600"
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
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-blue-600"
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
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-blue-600"
                  >
                    Parent

                    <SortIcon column="parent" />
                  </button>
                </th>

                {/* DESCRIPTION */}

                <th className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() =>
                      handleSort("description")
                    }
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-blue-600"
                  >
                    Description

                    <SortIcon column="description" />
                  </button>
                </th>

                {/* STATUS */}

                <th className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() =>
                      handleSort("status")
                    }
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-blue-600"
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
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-blue-600"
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

              {paginatedCategories.length >
              0 ? (
                paginatedCategories.map(
                  (
                    category,
                    index
                  ) => (
                    <tr
                      key={category.id}
                      className="group transition hover:bg-blue-50/40"
                    >

                      {/* # */}

                      <td className="px-5 py-4 text-sm font-medium text-slate-400">
                        {startIndex +
                          index +
                          1}
                      </td>

                      {/* CATEGORY */}

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {category.image && (
                            <img
                              src={category.image}
                              alt={category.name}
                              className="h-10 w-10 flex-shrink-0 rounded-xl object-cover border border-slate-200"
                            />
                          )}
                          <div>
                            <p className="font-semibold text-slate-800">
                              {category.name}
                            </p>

                            <p className="mt-0.5 text-xs text-slate-400">
                              ID: #
                              {
                                category.id
                              }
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
                        {category.parent}
                      </td>

                      {/* DESCRIPTION */}

                      <td className="max-w-xs px-5 py-4">
                        <p className="truncate text-sm text-slate-500">
                          {
                            category.description
                          }
                        </p>
                      </td>

                      {/* STATUS */}

                      <td className="px-5 py-4">

                        <button
                          type="button"
                          onClick={() =>
                            handleStatusChange(
                              category
                            )
                          }
                          title="Click to change status"
                          className={`
                            inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition hover:opacity-80

                            ${
                              category.status ===
                              "Active"
                                ? "bg-emerald-50 text-emerald-600"
                                : "bg-red-50 text-red-500"
                            }
                          `}
                        >
                          <span
                            className={`
                              h-1.5 w-1.5 rounded-full

                              ${
                                category.status ===
                                "Active"
                                  ? "bg-emerald-500"
                                  : "bg-red-500"
                              }
                            `}
                          />

                          {
                            category.status
                          }
                        </button>
                      </td>

                      {/* CREATED */}

                      <td className="px-5 py-4 text-sm text-slate-500">
                        {
                          category.createdAt
                        }
                      </td>

                      {/* ACTION */}

                      <td className="px-5 py-4">

                        <div className="flex justify-end gap-2">

                          {/* EDIT */}

                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                `/categories/${category.id}/edit`
                              )
                            }
                            title="Edit Category"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Edit className="h-4 w-4" />
                          </button>

                          {/* DELETE */}

                          <button
                            type="button"
                            onClick={() =>
                              handleDelete(
                                category
                              )
                            }
                            title="Delete Category"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>

                        </div>
                      </td>
                    </tr>
                  )
                )
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-16 text-center"
                  >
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
                        className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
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

          {paginatedCategories.length >
          0 ? (
            paginatedCategories.map(
              (category, index) => (
                <div
                  key={category.id}
                  className="p-4"
                >

                  {/* TOP */}

                  <div className="flex items-start justify-between gap-3">

                    <div>
                      <p className="text-xs text-slate-400">
                        #
                        {startIndex +
                          index +
                          1}
                      </p>

                      <h3 className="mt-1 font-semibold text-slate-800">
                        {
                          category.name
                        }
                      </h3>

                      <p className="mt-1 text-xs text-slate-400">
                        {
                          category.slug
                        }
                      </p>
                    </div>

                    {/* MOBILE STATUS */}

                    <button
                      type="button"
                      onClick={() =>
                        handleStatusChange(
                          category
                        )
                      }
                      className={`
                        inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold

                        ${
                          category.status ===
                          "Active"
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-red-50 text-red-500"
                        }
                      `}
                    >
                      <span
                        className={`
                          h-1.5 w-1.5 rounded-full

                          ${
                            category.status ===
                            "Active"
                              ? "bg-emerald-500"
                              : "bg-red-500"
                          }
                        `}
                      />

                      {
                        category.status
                      }
                    </button>
                  </div>

                  {/* DETAILS */}

                  <div className="mt-4 space-y-3 text-sm">

                    <div className="flex justify-between gap-4">
                      <span className="text-slate-400">
                        Parent
                      </span>

                      <span className="font-medium text-slate-600">
                        {
                          category.parent
                        }
                      </span>
                    </div>

                    <div className="flex justify-between gap-4">
                      <span className="text-slate-400">
                        Created
                      </span>

                      <span className="font-medium text-slate-600">
                        {
                          category.createdAt
                        }
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400">
                        Description
                      </span>

                      <p className="mt-1 text-slate-600">
                        {
                          category.description
                        }
                      </p>
                    </div>
                  </div>

                  {/* MOBILE ACTION */}

                  <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">

                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/categories/${category.id}/edit`
                        )
                      }
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-600"
                    >
                      <Edit className="h-4 w-4" />

                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleDelete(
                          category
                        )
                      }
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />

                      Delete
                    </button>
                  </div>
                </div>
              )
            )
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
                className="mt-4 text-sm font-semibold text-blue-600"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        {/* ===================================================
            PAGINATION
        ==================================================== */}

        <div className="flex flex-col gap-4 border-t border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">

          {/* Showing */}

          <p className="text-sm text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-700">
              {startRecord}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-slate-700">
              {endRecord}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-700">
              {
                sortedCategories.length
              }
            </span>{" "}
            categories
          </p>

          {/* Pagination */}

          {totalPages > 1 && (
            <div className="flex items-center gap-1">

              {/* Previous */}

              <button
                type="button"
                disabled={
                  safeCurrentPage === 1
                }
                onClick={() =>
                  setCurrentPage(
                    (page) =>
                      Math.max(
                        page - 1,
                        1
                      )
                  )
                }
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              {/* Page Numbers */}

              {pageNumbers.map((page) => (
                <button
                  type="button"
                  key={page}
                  onClick={() =>
                    setCurrentPage(page)
                  }
                  className={`
                    inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-medium transition

                    ${
                      safeCurrentPage ===
                      page
                        ? "bg-blue-600 text-white shadow-sm"
                        : "border border-slate-200 text-slate-600 hover:bg-blue-50 hover:text-blue-600"
                    }
                  `}
                >
                  {page}
                </button>
              ))}

              {/* Next */}

              <button
                type="button"
                disabled={
                  safeCurrentPage ===
                  totalPages
                }
                onClick={() =>
                  setCurrentPage(
                    (page) =>
                      Math.min(
                        page + 1,
                        totalPages
                      )
                  )
                }
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}