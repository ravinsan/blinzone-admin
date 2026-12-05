import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Swal from "sweetalert2";
import {
  ArrowDown,
  ArrowUp,
  ChevronRight,
  Edit,
  Filter,
  Globe,
  MapPin,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

import { stateService } from "@/services/stateService";
import { countryService } from "@/services/countryService";
import type { State } from "@/types/state";
import type { Country } from "@/types/country";
import Pagination from "@/components/ui/pagination";
import AsyncSelect from "@/components/ui/async-select";

type SortKey = "id" | "name" | "code" | "status" | "createdAt";
type SortDirection = "asc" | "desc";

const ITEMS_PER_PAGE = 10;

export default function StateIndex() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // =========================================================
  // STATES
  // =========================================================
  const [countries, setCountries] = useState<Country[]>([]);
  const [selectedCountryId, setSelectedCountryId] = useState<string>("");
  const [selectedCountryState, setSelectedCountryState] = useState<Country | null>(null);
  const [states, setStates] = useState<State[]>([]);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [showFilters, setShowFilters] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  // Load all countries for selector dropdown
  useEffect(() => {
    const loadCountries = async () => {
      try {
        const data = await countryService.getAllList();
        setCountries(data);
        const queryCountryId = searchParams.get("country_id");
        if (queryCountryId && data.some((c) => String(c.id) === queryCountryId)) {
          setSelectedCountryId(queryCountryId);
          const found = data.find((c) => String(c.id) === queryCountryId);
          if (found) setSelectedCountryState(found);
          return;
        }

        let defaultCountry = data.find(
          (country) => country.name.trim().toLowerCase() === "india"
        );
        if (!defaultCountry) {
          const result = await countryService.getAll({
            search: "India",
            per_page: 10,
          });
          const india = result.data.find(
            (country) => country.name.trim().toLowerCase() === "india"
          );
          if (india) {
            defaultCountry = india;
            setCountries([...data, india]);
          }
        }

        if (defaultCountry) {
          setSelectedCountryId(String(defaultCountry.id));
          setSelectedCountryState(defaultCountry);
        } else {
          console.error("India was not found in the countries list.");
        }
      } catch (error) {
        console.error("Failed to load countries:", error);
      }
    };

    void loadCountries();
  }, []);

  // Load states for selected country
  const loadStates = useCallback(async () => {
    if (!selectedCountryId) {
      setStates([]);
      return;
    }
    setLoading(true);
    try {
      const data = await stateService.getByCountry(selectedCountryId);
      setStates(data);
    } catch (error) {
      console.error("Failed to load states:", error);
    } finally {
      setLoading(false);
    }
  }, [selectedCountryId]);

  useEffect(() => {
    loadStates();
  }, [loadStates]);

  const selectedCountry = useMemo(() => {
    return countries.find((c) => String(c.id) === String(selectedCountryId));
  }, [countries, selectedCountryId]);

  // Handle Country Selection
  const handleCountryChange = (countryId: string) => {
    setSelectedCountryId(countryId);
    setCurrentPage(1);
    setSearchParams(countryId ? { country_id: countryId } : {});
  };

  const loadCountryOptions = useCallback(
    (query: string, pageNum: number) => countryService.getOptions(query, pageNum),
    []
  );

  // =========================================================
  // FILTER & SORT
  // =========================================================
  const filteredStates = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return states.filter((item) => {
      const matchesSearch =
        searchValue === "" ||
        item.name.toLowerCase().includes(searchValue) ||
        (item.code && item.code.toLowerCase().includes(searchValue));

      const matchesStatus =
        status === "All" || item.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [states, search, status]);

  const sortedStates = useMemo(() => {
    const data = [...filteredStates];

    data.sort((a, b) => {
      let valueA: string | number = a[sortKey] ?? "";
      let valueB: string | number = b[sortKey] ?? "";

      if (typeof valueA === "string") valueA = valueA.toLowerCase();
      if (typeof valueB === "string") valueB = valueB.toLowerCase();

      if (valueA < valueB) return sortDirection === "asc" ? -1 : 1;
      if (valueA > valueB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });

    return data;
  }, [filteredStates, sortKey, sortDirection]);

  // Client-side pagination over country's states
  const totalPages = Math.ceil(sortedStates.length / ITEMS_PER_PAGE) || 1;
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedStates = sortedStates.slice(startIndex, endIndex);

  const calculatedFrom = sortedStates.length === 0 ? 0 : startIndex + 1;
  const calculatedTo = Math.min(endIndex, sortedStates.length);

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
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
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
  const handleStatusChange = async (stateItem: State) => {
    const newStatus = stateItem.status === "Active" ? "Inactive" : "Active";

    const result = await Swal.fire({
      title: "Change Status?",
      text: `Do you want to change "${stateItem.name}" status from ${stateItem.status} to ${newStatus}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: `Yes, Make ${newStatus}`,
      cancelButtonText: "Cancel",
      reverseButtons: true,
      confirmButtonColor: "#2563eb",
      cancelButtonColor: "#64748b",
    });

    if (!result.isConfirmed) return;

    try {
      await stateService.toggleStatus(stateItem.id, stateItem.country_id, stateItem.status);
      await loadStates();
      Swal.fire({
        title: "Status Updated!",
        text: `${stateItem.name} is now ${newStatus}.`,
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      });
    } catch (error) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: "Failed to update state status.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    }
  };

  // =========================================================
  // DELETE
  // =========================================================
  const handleDelete = async (stateItem: State) => {
    const result = await Swal.fire({
      title: "Delete State?",
      text: `Are you sure you want to delete "${stateItem.name}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      reverseButtons: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
    });

    if (!result.isConfirmed) return;

    try {
      await stateService.delete(stateItem.id, stateItem.country_id);
      await loadStates();
      Swal.fire({
        title: "Deleted!",
        text: "State has been deleted successfully.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      });
    } catch (error) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: "Failed to delete state.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* ================= PAGE HEADER ================= */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-slate-500">
            <span>Master</span>
            <ChevronRight className="h-4 w-4" />
            <span className="font-medium text-slate-700">State</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            All States
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage states by country from here.
          </p>
        </div>

        <Link
          to={`/states/create${selectedCountryId ? `?country_id=${selectedCountryId}` : ""}`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-emerald-600 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add State
        </Link>
      </div>

      {/* ================= MAIN CARD ================= */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* ================= SEARCH / COUNTRY FILTER ================= */}
        <div className="border-b border-slate-200 p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Country Selector + Search */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center w-full lg:max-w-2xl">
              {/* Country Async Select with Debounce & Infinite Scroll */}
              <div className="w-full sm:min-w-[240px] sm:max-w-xs">
                <AsyncSelect
                  value={selectedCountryId}
                  onChange={(val, opt) => {
                    handleCountryChange(val);
                    if (opt?.data) setSelectedCountryState(opt.data);
                  }}
                  loadOptions={loadCountryOptions}
                  placeholder="Select Country..."
                  searchPlaceholder="Search country..."
                  prefixIcon={<Globe className="h-4 w-4" />}
                  initialSelectedOption={
                    selectedCountryState || selectedCountry
                      ? {
                          value: String(
                            (selectedCountryState || selectedCountry)?.id
                          ),
                          label:
                            (selectedCountryState || selectedCountry)?.name ||
                            "",
                          subLabel:
                            (selectedCountryState || selectedCountry)?.code ||
                            undefined,
                          data: selectedCountryState || selectedCountry,
                        }
                      : null
                  }
                />
              </div>

              {/* Search */}
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => handleSearch(event.target.value)}
                  placeholder="Search state name or code..."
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
                  onChange={(event) => handleStatusFilter(event.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 cursor-pointer"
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

                {/* STATE */}
                <th className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => handleSort("name")}
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-blue-600 cursor-pointer"
                  >
                    State <SortIcon column="name" />
                  </button>
                </th>

                {/* CODE */}
                <th className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => handleSort("code")}
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-blue-600 cursor-pointer"
                  >
                    State Code <SortIcon column="code" />
                  </button>
                </th>

                {/* COUNTRY */}
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Country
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
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-slate-500">
                    Loading states...
                  </td>
                </tr>
              ) : paginatedStates.length > 0 ? (
                paginatedStates.map((stateItem, index) => {
                  const displayIndex = calculatedFrom + index;
                  return (
                    <tr
                      key={stateItem.id}
                      className="group transition hover:bg-blue-50/40"
                    >
                      {/* # */}
                      <td className="px-5 py-4 text-sm font-medium text-slate-400">
                        {displayIndex}
                      </td>

                      {/* STATE */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <MapPin className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800">
                              {stateItem.name}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-400">
                              ID: #{stateItem.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* CODE */}
                      <td className="px-5 py-4">
                        {stateItem.code ? (
                          <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                            {stateItem.code}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">-</span>
                        )}
                      </td>

                      {/* COUNTRY */}
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
                          <Globe className="h-3 w-3 text-slate-400" />
                          {selectedCountry?.name || `Country #${stateItem.country_id}`}
                        </span>
                      </td>

                      {/* STATUS */}
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(stateItem)}
                          title="Click to change status"
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition hover:opacity-80 cursor-pointer ${
                            stateItem.status === "Active"
                              ? "bg-emerald-50 text-emerald-600"
                              : "bg-red-50 text-red-500"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              stateItem.status === "Active"
                                ? "bg-emerald-500"
                                : "bg-red-500"
                            }`}
                          />
                          {stateItem.status}
                        </button>
                      </td>

                      {/* CREATED */}
                      <td className="px-5 py-4 text-sm text-slate-500">
                        {stateItem.createdAt}
                      </td>

                      {/* ACTION */}
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          {/* EDIT */}
                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                `/states/${stateItem.id}/edit?country_id=${stateItem.country_id}`
                              )
                            }
                            title="Edit State"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                          >
                            <Edit className="h-4 w-4" />
                          </button>

                          {/* DELETE */}
                          <button
                            type="button"
                            onClick={() => handleDelete(stateItem)}
                            title="Delete State"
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
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <div className="mx-auto max-w-sm">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                        <Search className="h-5 w-5 text-slate-400" />
                      </div>

                      <h3 className="mt-4 text-sm font-semibold text-slate-700">
                        No states found
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {states.length === 0
                          ? `No states added for ${selectedCountry?.name || "this country"} yet.`
                          : "Try changing your search or filter."}
                      </p>

                      {search || status !== "All" ? (
                        <button
                          type="button"
                          onClick={clearFilters}
                          className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                        >
                          Clear filters
                        </button>
                      ) : (
                        <Link
                          to={`/states/create?country_id=${selectedCountryId}`}
                          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                          Add First State
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* ================= MOBILE VIEW ================= */}
        <div className="divide-y divide-slate-100 md:hidden">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Loading states...
            </div>
          ) : paginatedStates.length > 0 ? (
            paginatedStates.map((stateItem, index) => {
              const displayIndex = calculatedFrom + index;
              return (
                <div key={stateItem.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-400">
                        #{displayIndex}
                      </p>

                      <h3 className="mt-1 font-semibold text-slate-800">
                        {stateItem.name}
                      </h3>

                      {stateItem.code && (
                        <p className="mt-0.5 text-xs text-slate-400">
                          Code: {stateItem.code}
                        </p>
                      )}

                      <p className="mt-1 text-xs text-slate-500">
                        {selectedCountry?.name || `Country #${stateItem.country_id}`}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleStatusChange(stateItem)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                        stateItem.status === "Active"
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-red-50 text-red-500"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          stateItem.status === "Active"
                            ? "bg-emerald-500"
                            : "bg-red-500"
                        }`}
                      />
                      {stateItem.status}
                    </button>
                  </div>

                  <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/states/${stateItem.id}/edit?country_id=${stateItem.country_id}`
                        )
                      }
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                    >
                      <Edit className="h-4 w-4" />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(stateItem)}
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
                No states found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                {states.length === 0
                  ? `No states added for ${selectedCountry?.name || "this country"} yet.`
                  : "Try changing your search or filter."}
              </p>
            </div>
          )}
        </div>

        {/* ================= REUSABLE PAGINATION ================= */}
        <Pagination
          currentPage={safeCurrentPage}
          totalPages={totalPages}
          totalItems={sortedStates.length}
          from={calculatedFrom}
          to={calculatedTo}
          itemName="states"
          onPageChange={(page) => setCurrentPage(page)}
        />
      </div>
    </div>
  );
}
