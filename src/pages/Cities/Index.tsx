import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Swal from "sweetalert2";
import {
  ArrowDown,
  ArrowUp,
  Building2,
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

import { cityService } from "@/services/cityService";
import { stateService } from "@/services/stateService";
import { countryService } from "@/services/countryService";
import type { City } from "@/types/city";
import type { State } from "@/types/state";
import type { Country } from "@/types/country";
import Pagination from "@/components/ui/pagination";
import AsyncSelect from "@/components/ui/async-select";

type SortKey = "id" | "name" | "status" | "createdAt";
type SortDirection = "asc" | "desc";

const ITEMS_PER_PAGE = 10;

export default function CityIndex() {
  const [searchParams, setSearchParams] = useSearchParams();

  // =========================================================
  // STATE MANAGEMENT
  // =========================================================
  const [countries, setCountries] = useState<Country[]>([]);
  const [selectedCountryId, setSelectedCountryId] = useState<string>("");
  const [selectedCountryState, setSelectedCountryState] = useState<Country | null>(null);

  const [states, setStates] = useState<State[]>([]);
  const [selectedStateId, setSelectedStateId] = useState<string>("");
  const [loadingStates, setLoadingStates] = useState(false);

  const [cities, setCities] = useState<City[]>([]);
  const [loadingCities, setLoadingCities] = useState(false);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [showFilters, setShowFilters] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  // 1. Initial Load: Load Countries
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

  // 2. Load States whenever selectedCountryId changes
  useEffect(() => {
    if (!selectedCountryId) {
      setStates([]);
      setSelectedStateId("");
      return;
    }

    setLoadingStates(true);
    stateService
      .getByCountry(selectedCountryId)
      .then((data) => {
        setStates(data);
        const queryStateId = searchParams.get("state_id");
        if (queryStateId && data.some((s) => String(s.id) === queryStateId)) {
          setSelectedStateId(queryStateId);
        } else if (data.length > 0) {
          setSelectedStateId(String(data[0].id));
        } else {
          setSelectedStateId("");
        }
      })
      .catch((err) => console.error("Failed to load states:", err))
      .finally(() => setLoadingStates(false));
  }, [selectedCountryId]);

  // 3. Load Cities whenever selectedStateId changes
  const loadCities = useCallback(async () => {
    if (!selectedStateId) {
      setCities([]);
      return;
    }

    setLoadingCities(true);
    try {
      const data = await cityService.getByState(selectedStateId);
      setCities(data);
    } catch (err) {
      console.error("Failed to load cities:", err);
      setCities([]);
    } finally {
      setLoadingCities(false);
    }
  }, [selectedStateId]);

  useEffect(() => {
    loadCities();
  }, [loadCities]);

  // Update query params
  const updateQueryParams = (countryId: string, stateId: string) => {
    const params: Record<string, string> = {};
    if (countryId) params.country_id = countryId;
    if (stateId) params.state_id = stateId;
    setSearchParams(params);
  };

  // Handle Country selection change
  const handleCountryChange = (countryId: string) => {
    setSelectedCountryId(countryId);
    setSelectedStateId("");
    setCurrentPage(1);
    updateQueryParams(countryId, "");
  };

  // Handle State selection change
  const handleStateChange = (stateId: string) => {
    setSelectedStateId(stateId);
    setCurrentPage(1);
    updateQueryParams(selectedCountryId, stateId);
  };

  const loadCountryOptions = useCallback(
    (query: string, pageNum: number) => countryService.getOptions(query, pageNum),
    []
  );

  const selectedCountry = useMemo(() => {
    return countries.find((c) => String(c.id) === String(selectedCountryId));
  }, [countries, selectedCountryId]);

  const selectedState = useMemo(() => {
    return states.find((s) => String(s.id) === String(selectedStateId));
  }, [states, selectedStateId]);

  // =========================================================
  // FILTER & SORT
  // =========================================================
  const filteredCities = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return cities.filter((item) => {
      const matchesSearch =
        searchValue === "" || item.name.toLowerCase().includes(searchValue);

      const matchesStatus =
        status === "All" || item.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [cities, search, status]);

  const sortedCities = useMemo(() => {
    return [...filteredCities].sort((a, b) => {
      let aVal: any = a[sortKey];
      let bVal: any = b[sortKey];

      if (typeof aVal === "string") {
        aVal = aVal.toLowerCase();
        bVal = (bVal || "").toString().toLowerCase();
      }

      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredCities, sortKey, sortDirection]);

  // Pagination calculation
  const totalPages = Math.ceil(sortedCities.length / ITEMS_PER_PAGE) || 1;
  const paginatedCities = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return sortedCities.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [sortedCities, currentPage]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection("asc");
    }
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleStatusFilter = (value: string) => {
    setStatus(value);
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setSearch("");
    setStatus("All");
    setCurrentPage(1);
  };

  // =========================================================
  // ACTIONS: TOGGLE STATUS & DELETE
  // =========================================================
  const handleToggleStatus = async (cityItem: City) => {
    try {
      await cityService.toggleStatus(cityItem.id, cityItem.state_id, cityItem.status);
      setCities((prev) =>
        prev.map((c) =>
          c.id === cityItem.id
            ? { ...c, status: c.status === "Active" ? "Inactive" : "Active" }
            : c
        )
      );
      Swal.fire({
        title: "Updated!",
        text: `City status changed to ${cityItem.status === "Active" ? "Inactive" : "Active"}.`,
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: "Failed to update city status.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    }
  };

  const handleDelete = async (cityItem: City) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Do you want to delete "${cityItem.name}"? This action cannot be undone.`,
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
      await cityService.delete(cityItem.id, cityItem.state_id);
      await loadCities();
      Swal.fire({
        title: "Deleted!",
        text: "City has been deleted successfully.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      });
    } catch (error) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: "Failed to delete city.",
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
            <span className="font-medium text-slate-700">City</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            All Cities
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage cities by country and state.
          </p>
        </div>

        <Link
          to={`/cities/create${
            selectedCountryId ? `?country_id=${selectedCountryId}` : ""
          }${selectedStateId ? `&state_id=${selectedStateId}` : ""}`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-emerald-600 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add City
        </Link>
      </div>

      {/* ================= MAIN CARD ================= */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* ================= SEARCH / COUNTRY & STATE SELECTORS ================= */}
        <div className="border-b border-slate-200 p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Country Selector + State Selector + Search */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full lg:max-w-3xl">
              {/* Country Selector */}
              <div className="w-full">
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

              {/* State Selector */}
              <div className="w-full">
                <div className="relative">
                  <select
                    value={selectedStateId}
                    onChange={(e) => handleStateChange(e.target.value)}
                    disabled={loadingStates || states.length === 0}
                    className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 pr-8 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60 cursor-pointer"
                  >
                    {states.length === 0 ? (
                      <option value="">
                        {loadingStates ? "Loading states..." : "No states found"}
                      </option>
                    ) : (
                      states.map((s) => (
                        <option key={s.id} value={String(s.id)}>
                          {s.name} {s.code ? `(${s.code})` : ""}
                        </option>
                      ))
                    )}
                  </select>
                  <MapPin className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              {/* City Name Search */}
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => handleSearch(event.target.value)}
                  placeholder="Search city name..."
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
                Filters
                {status !== "All" && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                    1
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* ================= EXTENDED FILTERS ================= */}
          {showFilters && (
            <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Status:
                    </span>
                    <div className="flex items-center rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
                      {["All", "Active", "Inactive"].map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => handleStatusFilter(item)}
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

                {(search || status !== "All") && (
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

        {/* Selected Context Ribbon */}
        {selectedState && (
          <div className="flex items-center justify-between bg-slate-50/80 px-6 py-2.5 border-b border-slate-100 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="font-medium text-slate-700">Country:</span>
              <span className="rounded bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
                {selectedCountry?.name || "Selected"}
              </span>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-medium text-slate-700">State:</span>
              <span className="rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                {selectedState.name}
              </span>
            </div>
            <span>
              Total Cities:{" "}
              <strong className="text-slate-700">{filteredCities.length}</strong>
            </span>
          </div>
        )}

        {/* ================= TABLE ================= */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="border-b border-slate-100 bg-slate-50/75 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-6 py-4 font-semibold text-center w-16">S.N.</th>
                <th
                  onClick={() => handleSort("name")}
                  className="px-6 py-4 font-semibold text-slate-700 cursor-pointer select-none hover:text-blue-600"
                >
                  <div className="flex items-center gap-1.5">
                    <span>City Name</span>
                    {sortKey === "name" && (
                      sortDirection === "asc" ? (
                        <ArrowUp className="h-3.5 w-3.5 text-blue-600" />
                      ) : (
                        <ArrowDown className="h-3.5 w-3.5 text-blue-600" />
                      )
                    )}
                  </div>
                </th>
                <th className="px-6 py-4 font-semibold text-slate-700">State</th>
                <th className="px-6 py-4 font-semibold text-slate-700">Country</th>
                <th
                  onClick={() => handleSort("status")}
                  className="px-6 py-4 font-semibold text-slate-700 cursor-pointer select-none hover:text-blue-600"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Status</span>
                    {sortKey === "status" && (
                      sortDirection === "asc" ? (
                        <ArrowUp className="h-3.5 w-3.5 text-blue-600" />
                      ) : (
                        <ArrowDown className="h-3.5 w-3.5 text-blue-600" />
                      )
                    )}
                  </div>
                </th>
                <th
                  onClick={() => handleSort("createdAt")}
                  className="px-6 py-4 font-semibold text-slate-700 cursor-pointer select-none hover:text-blue-600"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Created Date</span>
                    {sortKey === "createdAt" && (
                      sortDirection === "asc" ? (
                        <ArrowUp className="h-3.5 w-3.5 text-blue-600" />
                      ) : (
                        <ArrowDown className="h-3.5 w-3.5 text-blue-600" />
                      )
                    )}
                  </div>
                </th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loadingCities ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-4 text-center">
                      <div className="mx-auto h-4 w-6 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-32 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-24 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-24 rounded bg-slate-100" />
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
              ) : !selectedStateId ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="mx-auto max-w-sm text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                        <MapPin className="h-6 w-6" />
                      </div>
                      <h3 className="mt-4 font-semibold text-slate-800">
                        No State Selected
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Please select a country and state from the dropdowns above to view cities.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : paginatedCities.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="mx-auto max-w-sm text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                        <Building2 className="h-6 w-6" />
                      </div>
                      <h3 className="mt-4 font-semibold text-slate-800">
                        No Cities Found
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {search || status !== "All"
                          ? "No cities match your active filters. Try resetting the filters."
                          : `No cities have been added to ${selectedState?.name || "this state"} yet.`}
                      </p>
                      <div className="mt-5">
                        <Link
                          to={`/cities/create?country_id=${selectedCountryId}&state_id=${selectedStateId}`}
                          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                          Add First City
                        </Link>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedCities.map((city, index) => {
                  const serialNumber = (currentPage - 1) * ITEMS_PER_PAGE + index + 1;
                  const isActive = city.status === "Active";

                  return (
                    <tr
                      key={city.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4 text-center text-xs font-semibold text-slate-400">
                        {serialNumber}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <Building2 className="h-4 w-4" />
                          </div>
                          <div>
                            <span className="font-semibold text-slate-800">
                              {city.name}
                            </span>
                            <p className="text-xs text-slate-400">
                              ID: #{city.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-xs font-medium text-slate-700">
                        {selectedState?.name || "-"}
                      </td>

                      <td className="px-6 py-4 text-xs font-medium text-slate-500">
                        {selectedCountry?.name || "-"}
                      </td>

                      <td className="px-6 py-4">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(city)}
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
                          {city.status}
                        </button>
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-500">
                        {city.createdAt || "-"}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/cities/${city.id}/edit?country_id=${selectedCountryId}&state_id=${city.state_id}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                            title="Edit City"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleDelete(city)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-red-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            title="Delete City"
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
        {sortedCities.length > 0 && (
          <div className="border-t border-slate-100 p-4">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={sortedCities.length}
              perPage={ITEMS_PER_PAGE}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>
    </div>
  );
}
