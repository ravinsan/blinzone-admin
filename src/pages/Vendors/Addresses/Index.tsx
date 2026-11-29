import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Swal from "sweetalert2";
import {
  ChevronRight,
  Edit,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";

import { vendorAddressService } from "../../../services/vendorAddressService";
import { vendorService } from "../../../services/vendorService";
import type { VendorAddress, Vendor } from "../../../types/vendor";
import Pagination from "../../../components/ui/pagination";
import AsyncSelect from "../../../components/ui/async-select";

export default function VendorAddressIndex() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedVendorId, setSelectedVendorId] = useState<string>(
    searchParams.get("vendor_id") || ""
  );
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);

  const [addresses, setAddresses] = useState<VendorAddress[]>([]);
  const [loading, setLoading] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("All");

  // Server pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [from, setFrom] = useState<number | null>(null);
  const [to, setTo] = useState<number | null>(null);
  const [perPage, setPerPage] = useState(10);

  // Initial load: If no vendor selected, fetch first vendor
  useEffect(() => {
    if (!selectedVendorId) {
      vendorService
        .getAll({ per_page: 1 })
        .then((res) => {
          if (res.data && res.data.length > 0) {
            setSelectedVendorId(String(res.data[0].id));
            setSelectedVendor(res.data[0]);
            setSearchParams({ vendor_id: String(res.data[0].id) });
          }
        })
        .catch((err) => console.error("Failed to load default vendor:", err));
    } else {
      vendorService
        .getById(selectedVendorId)
        .then((v) => setSelectedVendor(v))
        .catch((err) => console.error("Failed to load vendor details:", err));
    }
  }, []);

  // Debounce search input (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Load addresses
  const loadAddresses = useCallback(async () => {
    if (!selectedVendorId) {
      setAddresses([]);
      return;
    }

    setLoading(true);
    try {
      const res = await vendorAddressService.getByVendor(selectedVendorId, {
        search: debouncedSearch.trim() || undefined,
        status: status !== "All" ? status : undefined,
        page: currentPage,
      });

      setAddresses(res.data || []);
      setCurrentPage(res.current_page || 1);
      setTotalPages(res.last_page || 1);
      setTotalItems(res.total || 0);
      setFrom(res.from || 0);
      setTo(res.to || 0);
      setPerPage(res.per_page || 10);
    } catch (error) {
      console.error("Failed to load vendor addresses:", error);
      setAddresses([]);
    } finally {
      setLoading(false);
    }
  }, [selectedVendorId, debouncedSearch, status, currentPage]);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  const loadVendorOptions = useCallback(
    (query: string, pageNum: number) => vendorService.getOptions(query, pageNum),
    []
  );

  const handleVendorChange = (id: string, opt?: any) => {
    setSelectedVendorId(id);
    setSelectedVendor(opt?.data || null);
    setCurrentPage(1);
    setSearchParams(id ? { vendor_id: id } : {});
  };

  const handleDelete = async (address: VendorAddress) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Do you want to delete address "${address.address_1}"? This cannot be undone.`,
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
      await vendorAddressService.delete(address.id, address.vendor_id);
      Swal.fire({
        title: "Deleted!",
        text: "Vendor address has been deleted successfully.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      });
      loadAddresses();
    } catch (error: any) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: error?.message || "Failed to delete address.",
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
          <div className="mb-1 flex items-center gap-2 text-sm text-slate-500">
            <Link to="/vendors" className="hover:text-slate-700">
              Vendors
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="font-medium text-slate-700">Addresses</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            Vendor Addresses
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage store branches, legal documents, and delivery zones for vendors.
          </p>
        </div>

        <Link
          to={`/vendor-addresses/create${
            selectedVendorId ? `?vendor_id=${selectedVendorId}` : ""
          }`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-emerald-600 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Address
        </Link>
      </div>

      {/* Main Card */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Vendor Selector & Search */}
        <div className="border-b border-slate-200 p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full lg:max-w-xl">
              {/* Vendor Selector */}
              <div>
                <AsyncSelect
                  value={selectedVendorId}
                  onChange={(val, opt) => handleVendorChange(val, opt)}
                  loadOptions={loadVendorOptions}
                  placeholder="Select Vendor..."
                  searchPlaceholder="Search vendor..."
                  prefixIcon={<Users className="h-4 w-4" />}
                  initialSelectedOption={
                    selectedVendor
                      ? {
                          value: String(selectedVendor.id),
                          label:
                            selectedVendor.business_name ||
                            selectedVendor.owner_name ||
                            `Vendor #${selectedVendor.id}`,
                          subLabel: selectedVendor.owner_name
                            ? `Owner: ${selectedVendor.owner_name}`
                            : undefined,
                          data: selectedVendor,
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
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search address, email, PAN, GST..."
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
            </div>

            {/* Status Tabs */}
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1">
              {["All", "Active", "Inactive"].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setStatus(item);
                    setCurrentPage(1);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    status === item
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Selected Vendor Banner */}
        {selectedVendor && (
          <div className="flex items-center justify-between bg-slate-50/80 px-6 py-2.5 border-b border-slate-100 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="font-medium text-slate-700">Selected Vendor:</span>
              <span className="rounded bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
                {selectedVendor.business_name || selectedVendor.owner_name}
              </span>
              <span className="text-slate-400">•</span>
              <span>Phone: {selectedVendor.phone}</span>
            </div>
            <span>
              Total Addresses: <strong className="text-slate-700">{totalItems}</strong>
            </span>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="border-b border-slate-100 bg-slate-50/75 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-6 py-4 font-semibold text-center w-16">S.N.</th>
                <th className="px-6 py-4 font-semibold text-slate-700">Address Details</th>
                <th className="px-6 py-4 font-semibold text-slate-700">Location / Zone</th>
                <th className="px-6 py-4 font-semibold text-slate-700">Tax & Legal</th>
                <th className="px-6 py-4 font-semibold text-slate-700">Contact Info</th>
                <th className="px-6 py-4 font-semibold text-slate-700">Status</th>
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
                      <div className="h-4 w-32 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-28 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-28 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-6 w-16 rounded-full bg-slate-100" />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="ml-auto h-8 w-16 rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : !selectedVendorId ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="mx-auto max-w-sm text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                        <Users className="h-6 w-6" />
                      </div>
                      <h3 className="mt-4 font-semibold text-slate-800">
                        No Vendor Selected
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Please select a vendor from the dropdown above to view their store addresses.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : addresses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="mx-auto max-w-sm text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                        <MapPin className="h-6 w-6" />
                      </div>
                      <h3 className="mt-4 font-semibold text-slate-800">
                        No Addresses Found
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {debouncedSearch || status !== "All"
                          ? "No addresses match your active search or status filters."
                          : "No branch or store addresses added for this vendor yet."}
                      </p>
                      <div className="mt-5">
                        <Link
                          to={`/vendor-addresses/create?vendor_id=${selectedVendorId}`}
                          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                          Add First Address
                        </Link>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                addresses.map((addr, index) => {
                  const serialNumber = (currentPage - 1) * perPage + index + 1;
                  const isActive = addr.status === "Active";

                  return (
                    <tr
                      key={addr.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4 text-center text-xs font-semibold text-slate-400">
                        {serialNumber}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-start gap-2.5">
                          <MapPin className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <span className="font-semibold text-slate-800 block">
                              {addr.address_1}
                            </span>
                            {addr.address_2 && (
                              <span className="text-xs text-slate-500 block">
                                {addr.address_2}
                              </span>
                            )}
                            <span className="text-xs text-slate-400">
                              Landmark: {addr.landmark} {addr.sector ? `• Sector ${addr.sector}` : ""}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-xs">
                        <span className="font-medium text-slate-700 block">
                          {addr.city?.name || "-"}, {addr.state?.name || "-"}
                        </span>
                        <span className="text-slate-400 block">
                          {addr.country?.name || "-"}
                        </span>
                        {addr.deliveryZone && (
                          <span className="mt-1 inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-100">
                            Pin: {addr.deliveryZone.pincode}
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-xs">
                        <div className="flex flex-col gap-0.5 text-slate-600">
                          <span>
                            <strong className="text-slate-700">PAN:</strong> {addr.pan_number}
                          </span>
                          {addr.gst_number && (
                            <span>
                              <strong className="text-slate-700">GST:</strong> {addr.gst_number}
                            </span>
                          )}
                          {addr.fssai_number && (
                            <span className="text-[11px] text-slate-400">
                              FSSAI: {addr.fssai_number}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-xs">
                        <div className="flex flex-col gap-0.5 text-slate-600">
                          {addr.business_email && (
                            <span className="flex items-center gap-1 text-slate-500">
                              <Mail className="h-3 w-3" />
                              {addr.business_email}
                            </span>
                          )}
                          {addr.alternate_phone && (
                            <span className="flex items-center gap-1 text-slate-500">
                              <Phone className="h-3 w-3" />
                              {addr.alternate_phone}
                            </span>
                          )}
                          {addr.website && (
                            <a
                              href={addr.website.startsWith("http") ? addr.website : `https://${addr.website}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-600 hover:underline"
                            >
                              Website
                            </a>
                          )}
                        </div>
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
                          {addr.status}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/vendor-addresses/${addr.id}/edit?vendor_id=${selectedVendorId}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                            title="Edit Address"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleDelete(addr)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-red-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            title="Delete Address"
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
              itemName="addresses"
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>
    </div>
  );
}
