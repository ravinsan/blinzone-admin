import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  ChevronRight,
  Edit,
  MapPin,
  Plus,
  Search,
  Trash2,
  Truck,
  X,
} from "lucide-react";

import { deliveryZoneService } from "../../services/deliveryZoneService";
import type { DeliveryZone } from "../../types/deliveryZone";
import Pagination from "../../components/ui/pagination";

export default function DeliveryZoneIndex() {
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Server-side pagination states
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

  // Load delivery zones from API
  const loadDeliveryZones = useCallback(async () => {
    setLoading(true);
    try {
      const res = await deliveryZoneService.getAll({
        search: debouncedSearch.trim() || undefined,
        page: currentPage,
      });

      setDeliveryZones(res.data || []);
      setCurrentPage(res.current_page || 1);
      setTotalPages(res.last_page || 1);
      setTotalItems(res.total || 0);
      setFrom(res.from || 0);
      setTo(res.to || 0);
      setPerPage(res.per_page || 10);
    } catch (error) {
      console.error("Failed to load delivery zones:", error);
      setDeliveryZones([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, currentPage]);

  useEffect(() => {
    loadDeliveryZones();
  }, [loadDeliveryZones]);

  // Handle Delete
  const handleDelete = async (zone: DeliveryZone) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Do you want to delete delivery zone for "${zone.city_name} (${zone.pincode})"? This cannot be undone.`,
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
      await deliveryZoneService.delete(zone.id);
      Swal.fire({
        title: "Deleted!",
        text: "Delivery zone has been deleted successfully.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      });
      loadDeliveryZones();
    } catch (error: any) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: error?.message || "Failed to delete delivery zone.",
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
            <span className="font-medium text-slate-700">Delivery Zone</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            All Delivery Zones
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage serviceable cities and pincodes for deliveries.
          </p>
        </div>

        <Link
          to="/delivery-zones/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-emerald-600 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Delivery Zone
        </Link>
      </div>

      {/* ================= MAIN CARD ================= */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* ================= SEARCH HEADER ================= */}
        <div className="border-b border-slate-200 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Search Input */}
            <div className="relative w-full max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by city name or pincode..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {totalItems > 0 && (
              <span className="text-xs font-medium text-slate-500">
                Total Zones: <strong className="text-slate-700">{totalItems}</strong>
              </span>
            )}
          </div>
        </div>

        {/* ================= TABLE ================= */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="border-b border-slate-100 bg-slate-50/75 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-6 py-4 font-semibold text-center w-16">S.N.</th>
                <th className="px-6 py-4 font-semibold text-slate-700">City Name</th>
                <th className="px-6 py-4 font-semibold text-slate-700">Pincode</th>
                <th className="px-6 py-4 font-semibold text-slate-700">Created Date</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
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
                      <div className="h-6 w-20 rounded-full bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-28 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="ml-auto h-8 w-16 rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : deliveryZones.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="mx-auto max-w-sm text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                        <Truck className="h-6 w-6" />
                      </div>
                      <h3 className="mt-4 font-semibold text-slate-800">
                        No Delivery Zones Found
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {debouncedSearch
                          ? `No delivery zones match "${debouncedSearch}". Try another search.`
                          : "Start adding delivery zones with serviceable city names and pincodes."}
                      </p>
                      <div className="mt-5">
                        <Link
                          to="/delivery-zones/create"
                          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                          Add First Delivery Zone
                        </Link>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                deliveryZones.map((zone, index) => {
                  const serialNumber = (currentPage - 1) * perPage + index + 1;

                  return (
                    <tr
                      key={zone.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4 text-center text-xs font-semibold text-slate-400">
                        {serialNumber}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <Truck className="h-4 w-4" />
                          </div>
                          <div>
                            <span className="font-semibold text-slate-800">
                              {zone.city_name}
                            </span>
                            <p className="text-xs text-slate-400">
                              Zone #{zone.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-100">
                          <MapPin className="h-3 w-3 text-emerald-600" />
                          {zone.pincode}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-500">
                        {zone.createdAt || "-"}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/delivery-zones/${zone.id}/edit`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                            title="Edit Delivery Zone"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleDelete(zone)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-red-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            title="Delete Delivery Zone"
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
        {totalItems > 0 && (
          <div className="border-t border-slate-100 p-4">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              from={from}
              to={to}
              perPage={perPage}
              itemName="zones"
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>
    </div>
  );
}
