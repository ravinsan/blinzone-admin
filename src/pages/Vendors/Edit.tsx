import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Image as ImageIcon,
  Mail,
  Phone,
  Save,
  Truck,
  Upload,
  User,
  X,
} from "lucide-react";
import Swal from "sweetalert2";

import VendorCategoriesField, {
  createEmptyVendorCategorySelection,
  createVendorCategorySelections,
  getVendorCategoryPayload,
  type VendorCategorySelection,
} from "@/components/vendors/VendorCategoriesField";
import VendorServiceAreaField, {
  SERVICE_AREA_LOCAL,
  SERVICE_AREA_PAN_INDIA,
  validateServiceAreaFields,
} from "@/components/vendors/VendorServiceAreaField";
import { vendorService } from "@/services/vendorService";

export default function VendorEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [form, setForm] = useState({
    business_name: "",
    owner_name: "",
    phone: "",
    email: "",
    reference_by: "",
    description: "",
    offers: "",
    total_distance_cover: "",
    delivery_free_km: "",
    delivery_charge_per_km: "",
    delivery_time: "",
    service_area: SERVICE_AREA_PAN_INDIA,
    pin_code: "",
    local_address: "",
    status: "Active",
  });

  const [existingLogoUrl, setExistingLogoUrl] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [categorySelections, setCategorySelections] = useState<
    VendorCategorySelection[]
  >(() => [createEmptyVendorCategorySelection(0)]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!id) return;

    setLoading(true);
    vendorService
      .getById(id)
      .then((vendor) => {
        if (!vendor) {
          Swal.fire({
            title: "Not Found",
            text: "Vendor details could not be found.",
            icon: "error",
            confirmButtonColor: "#2563eb",
          }).then(() => navigate("/vendors"));
          return;
        }

        setForm({
          business_name: vendor.business_name || "",
          owner_name: vendor.owner_name || "",
          phone: vendor.phone || "",
          email: vendor.email || "",
          reference_by: vendor.reference_by || "",
          description: vendor.description || "",
          offers: vendor.offers || "",
          total_distance_cover: vendor.total_distance_cover !== null && vendor.total_distance_cover !== undefined ? String(vendor.total_distance_cover) : "",
          delivery_free_km: vendor.delivery_free_km !== null && vendor.delivery_free_km !== undefined ? String(vendor.delivery_free_km) : "",
          delivery_charge_per_km: vendor.delivery_charge_per_km !== null && vendor.delivery_charge_per_km !== undefined ? String(vendor.delivery_charge_per_km) : "",
          delivery_time: vendor.delivery_time || "",
          service_area:
            vendor.service_area === 2
              ? SERVICE_AREA_LOCAL
              : SERVICE_AREA_PAN_INDIA,
          pin_code: vendor.pin_code || "",
          local_address: vendor.local_address || "",
          status: vendor.status || "Active",
        });
        setCategorySelections(
          createVendorCategorySelections(vendor.vendor_categories),
        );

        if (vendor.logo) {
          setExistingLogoUrl(vendor.logo);
        }
      })
      .catch((err) => {
        console.error("Failed to load vendor details:", err);
        Swal.fire({
          title: "Error",
          text: "Failed to load vendor details.",
          icon: "error",
          confirmButtonColor: "#2563eb",
        });
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleChange = (field: string, value: any) => {
    setForm((current) => {
      const updated = {
        ...current,
        [field]: value,
      };
      if (field === "service_area" && value === SERVICE_AREA_PAN_INDIA) {
        updated.pin_code = "";
        updated.local_address = "";
      }
      return updated;
    });

    setErrors((current) => ({
      ...current,
      [field]: "",
      ...(field === "service_area" ? { pin_code: "", local_address: "" } : {}),
    }));
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        Swal.fire({
          title: "File Too Large",
          text: "Logo image size must not exceed 2MB.",
          icon: "warning",
          confirmButtonColor: "#2563eb",
        });
        return;
      }
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleRemoveLogo = () => {
    setLogoFile(null);
    if (logoPreview) {
      URL.revokeObjectURL(logoPreview);
      setLogoPreview(null);
    }
    setExistingLogoUrl(null);
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!form.business_name.trim()) newErrors.business_name = "Business name is required.";
    if (!form.owner_name.trim()) newErrors.owner_name = "Owner name is required.";
    const categoryPayload = getVendorCategoryPayload(categorySelections);
    if (categoryPayload.error) newErrors.categories = categoryPayload.error;
    Object.assign(
      newErrors,
      validateServiceAreaFields({
        service_area: form.service_area,
        pin_code: form.pin_code,
        local_address: form.local_address,
      })
    );

    return newErrors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (!id) return;

    setSubmitting(true);

    try {
      const { categories } = getVendorCategoryPayload(categorySelections);
      const payload = new FormData();
      payload.append("business_name", form.business_name.trim());
      payload.append("owner_name", form.owner_name.trim());
      if (form.phone.trim()) payload.append("phone", form.phone.trim());
      if (form.email.trim()) payload.append("email", form.email.trim());
      payload.append("reference_by", form.reference_by.trim());
      if (form.description.trim()) payload.append("description", form.description.trim());
      if (form.offers.trim()) payload.append("offers", form.offers.trim());
      if (form.total_distance_cover) payload.append("total_distance_cover", String(form.total_distance_cover));
      if (form.delivery_free_km) payload.append("delivery_free_km", String(form.delivery_free_km));
      if (form.delivery_charge_per_km) payload.append("delivery_charge_per_km", String(form.delivery_charge_per_km));
      if (form.delivery_time.trim()) payload.append("delivery_time", form.delivery_time.trim());
      payload.append("service_area", form.service_area);
      if (form.service_area === SERVICE_AREA_LOCAL) {
        payload.append("pin_code", form.pin_code.trim());
        payload.append("local_address", form.local_address.trim());
      }
      payload.append("status", form.status === "Active" ? "1" : "0");
      payload.append("categories", JSON.stringify(categories));

      if (logoFile) {
        payload.append("logo", logoFile);
      }

      await vendorService.update(id, payload);

      Swal.fire({
        title: "Updated!",
        text: "Vendor details have been updated successfully.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      }).then(() => {
        navigate("/vendors");
      });
    } catch (error: any) {
      console.error(error);

      if (error?.errors) {
        const fieldErrors: Record<string, string> = {};
        Object.keys(error.errors).forEach((key) => {
          fieldErrors[key] = error.errors[key][0];
        });
        setErrors(fieldErrors);
      }

      Swal.fire({
        title: "Error",
        text: error?.message || "Failed to update vendor. Please try again.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-slate-500">
            <Link
              to="/vendors"
              className="transition hover:text-slate-800"
            >
              Vendors
            </Link>
            <span>/</span>
            <span className="font-medium text-slate-700">Edit Vendor</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            Edit Vendor #{id}
          </h1>
        </div>

        <div>
          <Link
            to="/vendors"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Vendors
          </Link>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="font-semibold text-slate-800">
            Vendor Details
          </h2>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-slate-400">
            Loading vendor details...
          </div>
        ) : (
          <div className="grid gap-6 p-6 md:grid-cols-2">
            {/* Business Name */}
            <div>
              <label
                htmlFor="business_name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Business / Store Name <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="business_name"
                  type="text"
                  value={form.business_name}
                  onChange={(e) => handleChange("business_name", e.target.value)}
                  placeholder="e.g. Apex Electricals & Services"
                  className={`h-11 w-full rounded-xl border bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 ${
                    errors.business_name ? "border-red-400 ring-2 ring-red-100" : "border-slate-200"
                  }`}
                />
              </div>

              {errors.business_name && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.business_name}
                </p>
              )}
            </div>

            {/* Owner Name */}
            <div>
              <label
                htmlFor="owner_name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Owner Name <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="owner_name"
                  type="text"
                  value={form.owner_name}
                  onChange={(e) => handleChange("owner_name", e.target.value)}
                  placeholder="e.g. Mukesh Patel"
                  className={`h-11 w-full rounded-xl border bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 ${
                    errors.owner_name ? "border-red-400 ring-2 ring-red-100" : "border-slate-200"
                  }`}
                />
              </div>

              {errors.owner_name && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.owner_name}
                </p>
              )}
            </div>

            {/* Phone Number */}
            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Phone Number
              </label>

              <div className="relative">
                <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  placeholder="e.g. +91 98765 43210"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Email Address
              </label>

              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  placeholder="e.g. contact@apexelectricals.com"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reference_by"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Reference By
              </label>
              <input
                id="reference_by"
                type="text"
                value={form.reference_by}
                onChange={(e) => handleChange("reference_by", e.target.value)}
                placeholder="e.g. Referral name"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="md:col-span-2">
              <VendorCategoriesField
                selections={categorySelections}
                onChange={(selections) => {
                  setCategorySelections(selections);
                  setErrors((current) => ({ ...current, categories: "" }));
                }}
                disabled={submitting}
                error={errors.categories}
              />
            </div>

            <VendorServiceAreaField
              serviceArea={form.service_area}
              pinCode={form.pin_code}
              localAddress={form.local_address}
              errors={errors}
              disabled={submitting}
              onServiceAreaChange={(val) => handleChange("service_area", val)}
              onPinCodeChange={(val) => handleChange("pin_code", val)}
              onLocalAddressChange={(val) => handleChange("local_address", val)}
            />

            {/* Logo Upload */}
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Vendor Logo <span className="text-xs text-slate-400 font-normal">(JPG, PNG, WebP up to 2MB)</span>
              </label>

              <div className="flex flex-col sm:flex-row items-start gap-4">
                {logoPreview || existingLogoUrl ? (
                  <div className="relative h-24 w-24 rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex-shrink-0 group">
                    <img
                      src={logoPreview || existingLogoUrl || ""}
                      alt="Logo Preview"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      className="absolute right-1.5 top-1.5 rounded-full bg-red-600 p-1 text-white shadow-md hover:bg-red-700 cursor-pointer"
                      title="Remove logo"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 text-slate-400 flex-shrink-0">
                    <ImageIcon className="h-8 w-8" />
                  </div>
                )}

                <div className="flex-1 w-full">
                  <label className="flex h-24 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white p-4 text-center transition hover:border-blue-400 hover:bg-blue-50/50">
                    <Upload className="h-5 w-5 text-slate-400" />
                    <span className="mt-1.5 text-xs font-semibold text-blue-600">
                      {existingLogoUrl ? "Click to change logo" : "Click to upload logo"}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Square images look best (e.g. 200x200)
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Delivery & Operations */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 md:col-span-2">
              <div>
                <label
                  htmlFor="total_distance_cover"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Coverage (km)
                </label>

                <div className="relative">
                  <Truck className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="total_distance_cover"
                    type="number"
                    value={form.total_distance_cover}
                    onChange={(e) => handleChange("total_distance_cover", e.target.value)}
                    placeholder="e.g. 25"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="delivery_free_km"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Free Delivery (km)
                </label>

                <input
                  id="delivery_free_km"
                  type="number"
                  value={form.delivery_free_km}
                  onChange={(e) => handleChange("delivery_free_km", e.target.value)}
                  placeholder="e.g. 5"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="delivery_charge_per_km"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Charge / km (₹)
                </label>

                <input
                  id="delivery_charge_per_km"
                  type="number"
                  value={form.delivery_charge_per_km}
                  onChange={(e) => handleChange("delivery_charge_per_km", e.target.value)}
                  placeholder="e.g. 15"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="delivery_time"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Delivery Time
                </label>

                <input
                  id="delivery_time"
                  type="text"
                  value={form.delivery_time}
                  onChange={(e) => handleChange("delivery_time", e.target.value)}
                  placeholder="e.g. 45 mins"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Description & Offers */}
            <div className="md:col-span-2">
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Business Description
              </label>

              <textarea
                id="description"
                rows={3}
                value={form.description}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder="Tell customers about the store and specialty..."
                className="w-full rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="offers"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Special Offers / Promotional Text
              </label>

              <input
                id="offers"
                type="text"
                value={form.offers}
                onChange={(e) => handleChange("offers", e.target.value)}
                placeholder="e.g. 10% off on first home service booking"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Status */}
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Account Status
              </label>

              <div className="flex h-11 items-center gap-6">
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="status"
                    value="Active"
                    checked={form.status === "Active"}
                    onChange={() => handleChange("status", "Active")}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  Active
                </label>

                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="status"
                    value="Inactive"
                    checked={form.status === "Inactive"}
                    onChange={() => handleChange("status", "Inactive")}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  Inactive
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4">
          <Link
            to="/vendors"
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={submitting || loading}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-orange-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-orange-800 disabled:opacity-60 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {submitting ? "Updating..." : "Update Vendor"}
          </button>
        </div>
      </form>
    </div>
  );
}
