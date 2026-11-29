import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  CreditCard,
  QrCode,
  Save,
  Upload,
  User,
} from "lucide-react";
import Swal from "sweetalert2";

import { vendorBankService } from "../../../services/vendorBankService";
import { vendorService } from "../../../services/vendorService";
import type { Vendor } from "../../../types/vendor";

export default function VendorBankEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();

  const [selectedVendorId] = useState<string>(
    searchParams.get("vendor_id") || ""
  );
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);

  const [form, setForm] = useState({
    bank_name: "",
    account_number: "",
    account_holder_name: "",
    ifsc_code: "",
    upi_id: "",
  });

  const [existingQrUrl, setExistingQrUrl] = useState<string | null>(null);
  const [qrCodeFile, setQrCodeFile] = useState<File | null>(null);
  const [qrCodePreview, setQrCodePreview] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!id || !selectedVendorId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    Promise.all([
      vendorBankService.getById(id, selectedVendorId),
      vendorService.getById(selectedVendorId),
    ])
      .then(([detail, vendor]) => {
        if (vendor) setSelectedVendor(vendor);

        if (detail) {
          setForm({
            bank_name: detail.bank_name || "",
            account_number: detail.account_number || "",
            account_holder_name: detail.account_holder_name || "",
            ifsc_code: detail.ifsc_code || "",
            upi_id: detail.upi_id || "",
          });
          setExistingQrUrl(detail.qr_code_image || null);
        }
      })
      .catch((err) => {
        console.error("Failed to load bank detail:", err);
        Swal.fire({
          title: "Error",
          text: "Failed to load vendor bank details.",
          icon: "error",
          confirmButtonColor: "#2563eb",
        });
      })
      .finally(() => setLoading(false));
  }, [id, selectedVendorId]);

  const handleChange = (field: string, value: string) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => ({
      ...current,
      [field]: "",
    }));
  };

  const handleQrChange = (file: File | null) => {
    if (!file) {
      setQrCodeFile(null);
      setQrCodePreview(null);
      return;
    }

    if (!file.type.startsWith("image/")) {
      Swal.fire({
        title: "Invalid file type",
        text: "Please select an image file (PNG, JPG, WEBP).",
        icon: "warning",
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      Swal.fire({
        title: "File too large",
        text: "QR code image size should not exceed 5MB.",
        icon: "warning",
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    setQrCodeFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setQrCodePreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!form.bank_name.trim()) {
      newErrors.bank_name = "Bank name is required.";
    }
    if (!form.account_number.trim()) {
      newErrors.account_number = "Account number is required.";
    }
    if (!form.account_holder_name.trim()) {
      newErrors.account_holder_name = "Account holder name is required.";
    }
    if (!form.ifsc_code.trim()) {
      newErrors.ifsc_code = "IFSC code is required.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!id || !selectedVendorId) return;

    if (!validate()) {
      Swal.fire({
        title: "Validation Error",
        text: "Please fill in all required fields marked with an asterisk (*).",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("bank_name", form.bank_name.trim());
      formData.append("account_number", form.account_number.trim());
      formData.append("account_holder_name", form.account_holder_name.trim());
      formData.append("ifsc_code", form.ifsc_code.trim().toUpperCase());
      formData.append("upi_id", form.upi_id.trim() || "");
      if (qrCodeFile) formData.append("qr_code_image", qrCodeFile);

      await vendorBankService.update(id, selectedVendorId, formData);

      Swal.fire({
        title: "Success!",
        text: "Vendor bank detail updated successfully.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      });

      navigate(`/vendor-bank?vendor_id=${selectedVendorId}`);
    } catch (error: any) {
      console.error(error);
      const apiErrors = error?.response?.data?.errors;
      if (apiErrors) {
        const flatErrors: Record<string, string> = {};
        Object.keys(apiErrors).forEach((key) => {
          flatErrors[key] = Array.isArray(apiErrors[key]) ? apiErrors[key][0] : apiErrors[key];
        });
        setErrors(flatErrors);
      }
      Swal.fire({
        title: "Error",
        text: error?.response?.data?.message || error?.message || "Failed to update bank detail.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-slate-500">
            <Link to="/vendors" className="hover:text-slate-700">
              Vendors
            </Link>
            <span>/</span>
            <Link
              to={`/vendor-bank${selectedVendorId ? `?vendor_id=${selectedVendorId}` : ""}`}
              className="hover:text-slate-700"
            >
              Bank Details
            </Link>
            <span>/</span>
            <span className="font-medium text-slate-700">Edit #{id}</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            Edit Vendor Bank Detail
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Editing bank details for{" "}
            <span className="font-semibold text-slate-700">
              {selectedVendor?.business_name || selectedVendor?.owner_name || `Vendor #${selectedVendorId}`}
            </span>
          </p>
        </div>

        <Link
          to={`/vendor-bank${selectedVendorId ? `?vendor_id=${selectedVendorId}` : ""}`}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Bank Details
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Banking Details Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-5">
            <CreditCard className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-800">
              Bank Account Information
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Bank Name */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Bank Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.bank_name}
                onChange={(e) => handleChange("bank_name", e.target.value)}
                placeholder="e.g. HDFC Bank, State Bank of India"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                  errors.bank_name
                    ? "border-red-400 focus:border-red-500"
                    : "border-slate-200 focus:border-blue-500"
                }`}
              />
              {errors.bank_name && (
                <p className="mt-1 text-xs text-red-500">{errors.bank_name}</p>
              )}
            </div>

            {/* Account Holder Name */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Account Holder Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={form.account_holder_name}
                  onChange={(e) => handleChange("account_holder_name", e.target.value)}
                  placeholder="e.g. John Doe / Business Name"
                  className={`w-full rounded-xl border pl-10 pr-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                    errors.account_holder_name
                      ? "border-red-400 focus:border-red-500"
                      : "border-slate-200 focus:border-blue-500"
                  }`}
                />
              </div>
              {errors.account_holder_name && (
                <p className="mt-1 text-xs text-red-500">{errors.account_holder_name}</p>
              )}
            </div>

            {/* Account Number */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Account Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.account_number}
                onChange={(e) => handleChange("account_number", e.target.value)}
                placeholder="e.g. 50100123456789"
                className={`w-full rounded-xl border font-mono px-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                  errors.account_number
                    ? "border-red-400 focus:border-red-500"
                    : "border-slate-200 focus:border-blue-500"
                }`}
              />
              {errors.account_number && (
                <p className="mt-1 text-xs text-red-500">{errors.account_number}</p>
              )}
            </div>

            {/* IFSC Code */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                IFSC Code <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                maxLength={11}
                value={form.ifsc_code}
                onChange={(e) => handleChange("ifsc_code", e.target.value.toUpperCase())}
                placeholder="e.g. HDFC0001234"
                className={`w-full uppercase font-mono rounded-xl border px-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                  errors.ifsc_code
                    ? "border-red-400 focus:border-red-500"
                    : "border-slate-200 focus:border-blue-500"
                }`}
              />
              {errors.ifsc_code && (
                <p className="mt-1 text-xs text-red-500">{errors.ifsc_code}</p>
              )}
            </div>

            {/* UPI ID */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                UPI ID (Optional)
              </label>
              <input
                type="text"
                value={form.upi_id}
                onChange={(e) => handleChange("upi_id", e.target.value)}
                placeholder="e.g. storename@okhdfcbank"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>
        </div>

        {/* QR Code Upload Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-5">
            <QrCode className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-800">
              Payment QR Code (Optional)
            </h2>
          </div>

          <div className="max-w-xs">
            {qrCodePreview || existingQrUrl ? (
              <div className="relative h-44 w-44 rounded-xl border border-slate-200 bg-slate-50 p-2">
                <img
                  src={qrCodePreview || existingQrUrl || ""}
                  alt="QR Code"
                  className="h-full w-full object-contain rounded-lg"
                />
                <label className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-lg bg-white/90 text-slate-700 shadow hover:bg-white cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleQrChange(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>
            ) : (
              <label className="flex h-44 w-44 flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 text-slate-400 transition hover:border-blue-400 hover:bg-blue-50/30 cursor-pointer">
                <Upload className="h-7 w-7" />
                <span className="mt-2 text-xs font-medium">Upload QR Code</span>
                <span className="text-[10px] text-slate-400">PNG, JPG up to 5MB</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleQrChange(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            )}
          </div>
        </div>

        {/* Submit Actions */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex items-center justify-end gap-3">
          <Link
            to={`/vendor-bank${selectedVendorId ? `?vendor_id=${selectedVendorId}` : ""}`}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-center text-sm font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-emerald-600 disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {submitting ? "Updating..." : "Update Bank Details"}
          </button>
        </div>
      </form>
    </div>
  );
}
