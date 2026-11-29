import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  ArrowDown,
  ArrowUp,
  ChevronRight,
  Edit,
  Filter,
  Globe,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

import { countryService } from "../../services/countryService";
import type { Country } from "../../types/country";
import Pagination from "../../components/ui/pagination";

type SortKey = "id" | "name" | "code" | "status" | "createdAt";
type SortDirection = "asc" | "desc";

export default function CountryIndex() {
  const navigate = useNavigate();

  // =========================================================
  // STATES
  // =========================================================
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [showFilters, setShowFilters] = useState(false);

  // Pagination states from backend
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [from, setFrom] = useState<number | null>(null);
  const [to, setTo] = useState<number | null>(null);

  const [sortKey, setSortKey] = useState<SortKey>("id");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  // Load from API
  const loadCountries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await countryService.getAll({
        page: currentPage,
        search: search.trim() || undefined,
        status: status !== "All" ? status : undefined,
      });

      setCountries(res.data || []);
      setCurrentPage(res.current_page || 1);
      setTotalPages(res.last_page || 1);
      setTotalItems(res.total || 0);
      setFrom(res.from ?? null);
      setTo(res.to ?? null);
    } catch (error) {
      console.error("Failed to load countries:", error);
    } finally {
      setLoading(false);
    }
  }, [currentPage, search, status]);

  useEffect(() => {
    loadCountries();
  }, [loadCountries]);

  // =========================================================
  // SORT (CURRENT PAGE)
  // =========================================================
  const sortedCountries = useMemo(() => {
    const data = [...countries];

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
  }, [countries, sortKey, sortDirection]);

  // =========================================================
  // HANDLERS
  // =========================================================
  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleStatusFilter = (value: string) => {
    setStatus(value);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearch("");
    setStatus("All");
    setCurrentPage(1);
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection((current) =>
        current === "asc" ? "desc" : "asc"
      );
    } else {
      setSortKey(key);
      setSortDirection("asc");
    }
  };

  const SortIcon = ({ column }: { column: SortKey }) => {
    if (sortKey !== column) {
      return <span className="text-slate-300">↕</span>;
    }
    return sortDirection === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-blue-600" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-blue-600" />
    );
  };

  // =========================================================
  // STATUS CHANGE
  // =========================================================
  const handleStatusChange = async (country: Country) => {
    const newStatus =
      country.status === "Active" ? "Inactive" : "Active";

    const result = await Swal.fire({
      title: "Change Status?",
      text: `Do you want to change "${country.name}" status from ${country.status} to ${newStatus}?`,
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
      await countryService.toggleStatus(country);
    } catch (error) {
      console.error(error);
    }

    setCountries((current) =>
      current.map((item) =>
        item.id === country.id
          ? {
              ...item,
              status: newStatus,
            }
          : item
      )
    );

    Swal.fire({
      title: "Status Updated!",
      text: `${country.name} is now ${newStatus}.`,
      icon: "success",
      confirmButtonText: "OK",
      confirmButtonColor: "#2563eb",
    });
  };

  // =========================================================
  // DELETE
  // =========================================================
  const handleDelete = async (country: Country) => {
    const result = await Swal.fire({
      title: "Delete Country?",
      text: `Are you sure you want to delete "${country.name}"?`,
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
      await countryService.delete(country.id);
    } catch (error) {
      console.error(error);
    }

    loadCountries();

    Swal.fire({
      title: "Deleted!",
      text: "Country has been deleted successfully.",
      icon: "success",
      confirmButtonText: "OK",
      confirmButtonColor: "#2563eb",
    });
  };

  return (
    <div className="space-y-6">
      {/* ================= PAGE HEADER ================= */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-slate-500">
            <span>Master</span>
            <ChevronRight className="h-4 w-4" />
            <span className="font-medium text-slate-700">Country</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            All Countries
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage all countries and country codes from here.
          </p>
        </div>

        <Link
          to="/countries/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-emerald-600 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Country
        </Link>
      </div>

      {/* ================= MAIN CARD ================= */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* ================= SEARCH / FILTER ================= */}
        <div className="border-b border-slate-200 p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search */}
            <div className="relative w-full lg:max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                value={search}
                onChange={(event) => handleSearch(event.target.value)}
                placeholder="Search country name or code..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => handleSearch("")}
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
                onClick={() => setShowFilters((current) => !current)}
                className={`inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition cursor-pointer ${
                  showFilters || status !== "All"
                    ? "border-blue-200 bg-blue-50 text-blue-600"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Filter className="h-4 w-4" />
                Filter
                {status !== "All" && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
                    1
                  </span>
                )}
              </button>

              {(search || status !== "All") && (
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

          {/* ================= FILTER AREA ================= */}
          {showFilters && (
            <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Status
                </label>

                <select
                  value={status}
                  onChange={(event) =>
                    handleStatusFilter(event.target.value)
                  }
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* ================= DESKTOP TABLE ================= */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[800px] text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                {/* # */}
                <th className="w-16 px-5 py-4">
                  <button
                    type="button"
                    onClick={() => handleSort("id")}
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-blue-600 cursor-pointer"
                  >
                    # <SortIcon column="id" />
                  </button>
                </th>

                {/* COUNTRY */}
                <th className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => handleSort("name")}
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-blue-600 cursor-pointer"
                  >
                    Country <SortIcon column="name" />
                  </button>
                </th>

                {/* CODE */}
                <th className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => handleSort("code")}
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-blue-600 cursor-pointer"
                  >
                    Country Code <SortIcon column="code" />
                  </button>
                </th>

                {/* STATUS */}
                <th className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => handleSort("status")}
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-blue-600 cursor-pointer"
                  >
                    Status <SortIcon column="status" />
                  </button>
                </th>

                {/* CREATED */}
                <th className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => handleSort("createdAt")}
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-blue-600 cursor-pointer"
                  >
                    Created <SortIcon column="createdAt" />
                  </button>
                </th>

                {/* ACTION */}
                <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-500">
                    Loading countries...
                  </td>
                </tr>
              ) : sortedCountries.length > 0 ? (
                sortedCountries.map((country, index) => {
                  const displayIndex = (from ?? 1) + index;
                  return (
                    <tr
                      key={country.id}
                      className="group transition hover:bg-blue-50/40"
                    >
                      {/* # */}
                      <td className="px-5 py-4 text-sm font-medium text-slate-400">
                        {displayIndex}
                      </td>

                      {/* COUNTRY */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <Globe className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800">
                              {country.name}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-400">
                              ID: #{country.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* CODE */}
                      <td className="px-5 py-4">
                        {country.code ? (
                          <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                            {country.code}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">-</span>
                        )}
                      </td>

                      {/* STATUS */}
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(country)}
                          title="Click to change status"
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition hover:opacity-80 cursor-pointer ${
                            country.status === "Active"
                              ? "bg-emerald-50 text-emerald-600"
                              : "bg-red-50 text-red-500"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              country.status === "Active"
                                ? "bg-emerald-500"
                                : "bg-red-500"
                            }`}
                          />
                          {country.status}
                        </button>
                      </td>

                      {/* CREATED */}
                      <td className="px-5 py-4 text-sm text-slate-500">
                        {country.createdAt}
                      </td>

                      {/* ACTION */}
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          {/* EDIT */}
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/countries/${country.id}/edit`)
                            }
                            title="Edit Country"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                          >
                            <Edit className="h-4 w-4" />
                          </button>

                          {/* DELETE */}
                          <button
                            type="button"
                            onClick={() => handleDelete(country)}
                            title="Delete Country"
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
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <div className="mx-auto max-w-sm">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                        <Search className="h-5 w-5 text-slate-400" />
                      </div>

                      <h3 className="mt-4 text-sm font-semibold text-slate-700">
                        No countries found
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

        {/* ================= MOBILE VIEW ================= */}
        <div className="divide-y divide-slate-100 md:hidden">
          {sortedCountries.length > 0 ? (
            sortedCountries.map((country, index) => {
              const displayIndex = (from ?? 1) + index;
              return (
                <div key={country.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-400">
                        #{displayIndex}
                      </p>

                      <h3 className="mt-1 font-semibold text-slate-800">
                        {country.name}
                      </h3>

                      {country.code && (
                        <p className="mt-1 text-xs text-slate-400">
                          Code: {country.code}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleStatusChange(country)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                        country.status === "Active"
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-red-50 text-red-500"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          country.status === "Active"
                            ? "bg-emerald-500"
                            : "bg-red-500"
                        }`}
                      />
                      {country.status}
                    </button>
                  </div>

                  <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/countries/${country.id}/edit`)
                      }
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                    >
                      <Edit className="h-4 w-4" />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(country)}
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
                No countries found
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

        {/* ================= REUSABLE PAGINATION ================= */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          from={from}
          to={to}
          itemName="countries"
          onPageChange={(page) => setCurrentPage(page)}
        />
      </div>
    </div>
  );
}
