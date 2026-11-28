import { useCallback, useEffect, useState } from "react";
import {
  ChevronRight,
  Info,
  Ruler,
  Search,
  Scale,
  X,
} from "lucide-react";

import { unitService } from "../../services/unitService";
import type { Unit } from "../../types/unit";
import Pagination from "../../components/ui/pagination";

export default function UnitIndex() {
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(false);

  // Search filter
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [from, setFrom] = useState<number | null>(null);
  const [to, setTo] = useState<number | null>(null);
  const [perPage, setPerPage] = useState(10);

  // Debounce search input (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Load units
  const loadUnits = useCallback(async () => {
    setLoading(true);
    try {
      const res = await unitService.getPaginated({
        search: debouncedSearch.trim() || undefined,
        page: currentPage,
        per_page: perPage,
      });

      setUnits(res.data || []);
      setCurrentPage(res.current_page || 1);
      setTotalPages(res.last_page || 1);
      setTotalItems(res.total || 0);
      setFrom(res.from || 0);
      setTo(res.to || 0);
      setPerPage(res.per_page || 10);
    } catch (error) {
      console.error("Failed to load units:", error);
      setUnits([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, currentPage, perPage]);

  useEffect(() => {
    loadUnits();
  }, [loadUnits]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-slate-500">
            <span>Master</span>
            <ChevronRight className="h-4 w-4" />
            <span className="font-medium text-slate-700">Units</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            Units of Measurement
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Standard measurement units used across vendor services, pricing, and quantities.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700 border border-blue-100">
          <Scale className="h-4 w-4" />
          <span>Active Units: {totalItems}</span>
        </div>
      </div>

      {/* Main Card */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Search Bar */}
        <div className="border-b border-slate-200 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search unit by name, symbol, slug..."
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

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Info className="h-4 w-4 text-slate-400" />
              <span>Available for service rate and dimension configurations</span>
            </div>
          </div>
        </div>

        {/* Units Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="border-b border-slate-100 bg-slate-50/75 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4 text-center">#</th>
                <th className="px-6 py-4">Unit Name</th>
                <th className="px-6 py-4">Symbol / Short</th>
                <th className="px-6 py-4">Slug Identifier</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-center">Sort Order</th>
                <th className="px-6 py-4">Created Date</th>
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
                      <div className="h-4 w-32 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-6 w-16 rounded-full bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-24 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-40 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-6 w-16 rounded-full bg-slate-100" />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="mx-auto h-4 w-8 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-20 rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : units.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <div className="mx-auto max-w-sm text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                        <Ruler className="h-6 w-6" />
                      </div>
                      <h3 className="mt-4 font-semibold text-slate-800">
                        No Units Found
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {debouncedSearch
                          ? `No units match your search query "${debouncedSearch}".`
                          : "No measurement units configured in the system yet."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                units.map((unit, index) => {
                  const serialNumber = (currentPage - 1) * perPage + index + 1;
                  const isActive = unit.status === "Active";

                  return (
                    <tr
                      key={unit.id}
                      className="transition-colors hover:bg-slate-50/50"
                    >
                      <td className="px-6 py-4 text-center font-medium text-slate-400">
                        {serialNumber}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <Ruler className="h-4 w-4" />
                          </div>
                          <div>
                            <span className="font-semibold text-slate-800">
                              {unit.name}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        {unit.short_name ? (
                          <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 border border-slate-200">
                            {unit.short_name}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">-</span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <code className="text-xs text-slate-500 bg-slate-50 px-2 py-0.5 rounded">
                          {unit.slug || "-"}
                        </code>
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-500 max-w-xs truncate">
                        {unit.description || "-"}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isActive ? "bg-emerald-500" : "bg-red-500"
                            }`}
                          />
                          {unit.status}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-center font-mono text-xs text-slate-600">
                        {unit.sort_order ?? 0}
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-500">
                        {unit.createdAt}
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
              itemName="units"
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>
    </div>
  );
}
