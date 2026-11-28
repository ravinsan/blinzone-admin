import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Swal from "sweetalert2";
import {
  ChevronRight,
  CreditCard,
  Edit,
  Plus,
  QrCode,
  Trash2,
  Users,
  X,
} from "lucide-react";

import { vendorBankService } from "../../../services/vendorBankService";
import { vendorService } from "../../../services/vendorService";
import type { VendorBankDetail, Vendor } from "../../../types/vendor";
import Pagination from "../../../components/ui/pagination";
import AsyncSelect from "../../../components/ui/async-select";

export default function VendorBankIndex() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedVendorId, setSelectedVendorId] = useState<string>(
    searchParams.get("vendor_id") || ""
  );
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);

  const [bankDetails, setBankDetails] = useState<VendorBankDetail[]>([]);
  const [loading, setLoading] = useState(false);

  // QR Code preview modal
  const [previewQr, setPreviewQr] = useState<{ url: string; title: string } | null>(null);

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

  // Load bank details
  const loadBankDetails = useCallback(async () => {
    if (!selectedVendorId) {
      setBankDetails([]);
      return;
    }

    setLoading(true);
    try {
      const res = await vendorBankService.getByVendor(selectedVendorId, {
        page: currentPage,
      });

      setBankDetails(res.data || []);
      setCurrentPage(res.current_page || 1);
      setTotalPages(res.last_page || 1);
      setTotalItems(res.total || 0);
      setFrom(res.from || 0);
      setTo(res.to || 0);
      setPerPage(res.per_page || 10);
    } catch (error) {
      console.error("Failed to load vendor bank details:", error);
      setBankDetails([]);
    } finally {
      setLoading(false);
    }
  }, [selectedVendorId, currentPage]);

  useEffect(() => {
    loadBankDetails();
  }, [loadBankDetails]);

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

  const handleDelete = async (detail: VendorBankDetail) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Do you want to delete bank account "${detail.bank_name} - ${detail.account_number}"? This cannot be undone.`,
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
      await vendorBankService.delete(detail.id, detail.vendor_id);
      Swal.fire({
        title: "Deleted!",
        text: "Bank detail has been deleted successfully.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      });
      loadBankDetails();
    } catch (error: any) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: error?.message || "Failed to delete bank detail.",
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
            <span className="font-medium text-slate-700">Bank Details</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            Vendor Bank Accounts
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage payout bank accounts, IFSC codes, and UPI QR codes for vendors.
          </p>
        </div>

        <Link
          to={`/vendor-bank/create${
            selectedVendorId ? `?vendor_id=${selectedVendorId}` : ""
          }`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-emerald-600 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Bank Account
        </Link>
      </div>

      {/* Main Card */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Vendor Selector */}
        <div className="border-b border-slate-200 p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="w-full sm:max-w-md">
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
                    : undefined
                }
              />
            </div>

            {selectedVendor && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-medium text-slate-700">
                  {selectedVendor.business_name}
                </span>
                <span>•</span>
                <span>Phone: {selectedVendor.phone}</span>
              </div>
            )}
          </div>
        </div>

        {/* Bank Details Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="border-b border-slate-100 bg-slate-50/75 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4 text-center">#</th>
                <th className="px-6 py-4">Bank & Account</th>
                <th className="px-6 py-4">Account Holder</th>
                <th className="px-6 py-4">IFSC Code</th>
                <th className="px-6 py-4">UPI & QR Code</th>
                <th className="px-6 py-4">Added Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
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
                      <div className="h-4 w-24 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-28 rounded bg-slate-100" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-20 rounded bg-slate-100" />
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
                        Please select a vendor from the dropdown above to view their bank account details.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : bankDetails.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="mx-auto max-w-sm text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                        <CreditCard className="h-6 w-6" />
                      </div>
                      <h3 className="mt-4 font-semibold text-slate-800">
                        No Bank Accounts Found
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        This vendor has not added any payout bank account or UPI details yet.
                      </p>
                      <div className="mt-5">
                        <Link
                          to={`/vendor-bank/create?vendor_id=${selectedVendorId}`}
                          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                          Add Bank Account
                        </Link>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                bankDetails.map((detail, index) => {
                  const serialNumber = (currentPage - 1) * perPage + index + 1;

                  return (
                    <tr
                      key={detail.id}
                      className="transition-colors hover:bg-slate-50/50"
                    >
                      <td className="px-6 py-4 text-center font-medium text-slate-400">
                        {serialNumber}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <CreditCard className="h-5 w-5" />
                          </div>
                          <div>
                            <div className="font-semibold text-slate-800">
                              {detail.bank_name}
                            </div>
                            <div className="font-mono text-xs text-slate-500">
                              A/C: {detail.account_number}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 font-medium text-slate-700">
                        {detail.account_holder_name}
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-block rounded-md bg-slate-100 px-2 py-1 font-mono text-xs font-semibold text-slate-700">
                          {detail.ifsc_code}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div>
                            {detail.upi_id ? (
                              <div className="font-mono text-xs text-slate-700">
                                {detail.upi_id}
                              </div>
                            ) : (
                              <span className="text-xs text-slate-400">No UPI ID</span>
                            )}
                          </div>

                          {detail.qr_code_image && (
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewQr({
                                  url: detail.qr_code_image!,
                                  title: `${detail.bank_name} QR Code`,
                                })
                              }
                              className="group relative flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-blue-400 hover:text-blue-600 cursor-pointer"
                              title="View QR Code"
                            >
                              <QrCode className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-500">
                        {detail.createdAt}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/vendor-bank/${detail.id}/edit?vendor_id=${selectedVendorId}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                            title="Edit Bank Details"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleDelete(detail)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-red-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            title="Delete Bank Detail"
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
              itemName="bank accounts"
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>

      {/* QR Code Preview Modal */}
      {previewQr && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-semibold text-slate-800">{previewQr.title}</h3>
              <button
                type="button"
                onClick={() => setPreviewQr(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 flex flex-col items-center">
              <img
                src={previewQr.url}
                alt="QR Code"
                className="max-h-72 w-auto rounded-xl border border-slate-200 object-contain p-2"
              />
            </div>
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => setPreviewQr(null)}
                className="w-full rounded-xl bg-slate-100 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
