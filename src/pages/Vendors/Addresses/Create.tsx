import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Calendar,
  CreditCard,
  FileText,
  Globe,
  Image as ImageIcon,
  Mail,
  MapPin,
  Phone,
  Save,
  Shield,
  Upload,
  Users,
  X,
} from "lucide-react";
import Swal from "sweetalert2";

import { vendorAddressService } from "../../../services/vendorAddressService";
import { vendorService } from "../../../services/vendorService";
import { countryService } from "../../../services/countryService";
import { stateService } from "../../../services/stateService";
import { cityService } from "../../../services/cityService";
import { deliveryZoneService } from "../../../services/deliveryZoneService";
import type { Vendor } from "../../../types/vendor";
import type { Country } from "../../../types/country";
import type { DeliveryZone } from "../../../types/deliveryZone";
import type { State } from "../../../types/state";
import type { City } from "../../../types/city";
import AsyncSelect from "../../../components/ui/async-select";

export default function VendorAddressCreate() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [selectedVendorId, setSelectedVendorId] = useState<string>(
    searchParams.get("vendor_id") || ""
  );
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [selectedDeliveryZone, setSelectedDeliveryZone] = useState<DeliveryZone | null>(null);

  const [form, setForm] = useState({
    address_1: "",
    address_2: "",
    sector: "",
    landmark: "",
    country_id: "",
    state_id: "",
    city_id: "",
    delivery_zone_id: "",
    pan_number: "",
    gst_number: "",
    fssai_number: "",
    fssai_expiry_date: "",
    alternate_phone: "",
    business_email: "",
    website: "",
    description: "",
    latitude: "",
    longitude: "",
    status: "Active",
  });

  // Cascading states & cities
  const [states, setStates] = useState<State[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  // File uploads
  const [shopImage, setShopImage] = useState<File | null>(null);
  const [shopPreview, setShopPreview] = useState<string | null>(null);

  const [panCardImage, setPanCardImage] = useState<File | null>(null);
  const [panPreview, setPanPreview] = useState<string | null>(null);

  const [aadhaarFront, setAadhaarFront] = useState<File | null>(null);
  const [aadhaarFrontPreview, setAadhaarFrontPreview] = useState<string | null>(null);

  const [aadhaarBack, setAadhaarBack] = useState<File | null>(null);
  const [aadhaarBackPreview, setAadhaarBackPreview] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load vendor detail if pre-selected
  useEffect(() => {
    if (selectedVendorId) {
      vendorService
        .getById(selectedVendorId)
        .then((v) => {
          if (v) setSelectedVendor(v);
        })
        .catch((err) => console.error("Failed to load vendor:", err));
    }
  }, [selectedVendorId]);

  // Load states when country changes
  useEffect(() => {
    if (!form.country_id) {
      setStates([]);
      setForm((prev) => ({ ...prev, state_id: "", city_id: "" }));
      return;
    }

    setLoadingStates(true);
    stateService
      .getByCountry(form.country_id)
      .then((res) => {
        setStates(res);
      })
      .catch((err) => console.error("Failed to load states:", err))
      .finally(() => setLoadingStates(false));
  }, [form.country_id]);

  // Load cities when state changes
  useEffect(() => {
    if (!form.state_id) {
      setCities([]);
      setForm((prev) => ({ ...prev, city_id: "" }));
      return;
    }

    setLoadingCities(true);
    cityService
      .getByState(form.state_id)
      .then((res) => {
        setCities(res);
      })
      .catch((err) => console.error("Failed to load cities:", err))
      .finally(() => setLoadingCities(false));
  }, [form.state_id]);

  const handleChange = (field: string, value: any) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => ({
      ...current,
      [field]: "",
    }));
  };

  const handleFileChange = (
    file: File | null,
    setFile: (f: File | null) => void,
    setPreview: (p: string | null) => void
  ) => {
    if (!file) {
      setFile(null);
      setPreview(null);
      return;
    }

    if (!file.type.startsWith("image/")) {
      Swal.fire({
        title: "Invalid file type",
        text: "Please select an image file (PNG, JPG, WEBP, etc.).",
        icon: "warning",
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      Swal.fire({
        title: "File too large",
        text: "Image file size should not exceed 5MB.",
        icon: "warning",
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    setFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!selectedVendorId) {
      newErrors.vendor_id = "Vendor selection is required.";
    }
    if (!form.address_1.trim()) {
      newErrors.address_1 = "Address line 1 is required.";
    }
    if (!form.landmark.trim()) {
      newErrors.landmark = "Landmark is required.";
    }
    if (!form.country_id) {
      newErrors.country_id = "Country is required.";
    }
    if (!form.state_id) {
      newErrors.state_id = "State is required.";
    }
    if (!form.city_id) {
      newErrors.city_id = "City is required.";
    }
    if (!form.delivery_zone_id) {
      newErrors.delivery_zone_id = "Delivery zone is required.";
    }
    if (!form.pan_number.trim()) {
      newErrors.pan_number = "PAN number is required.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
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
      formData.append("address_1", form.address_1.trim());
      if (form.address_2.trim()) formData.append("address_2", form.address_2.trim());
      if (form.sector.trim()) formData.append("sector", form.sector.trim());
      formData.append("landmark", form.landmark.trim());
      formData.append("country_id", form.country_id);
      formData.append("state_id", form.state_id);
      formData.append("city_id", form.city_id);
      formData.append("delivery_zone_id", form.delivery_zone_id);
      formData.append("pan_number", form.pan_number.trim().toUpperCase());
      if (form.gst_number.trim()) formData.append("gst_number", form.gst_number.trim().toUpperCase());
      if (form.fssai_number.trim()) formData.append("fssai_number", form.fssai_number.trim());
      if (form.fssai_expiry_date) formData.append("fssai_expiry_date", form.fssai_expiry_date);
      if (form.alternate_phone.trim()) formData.append("alternate_phone", form.alternate_phone.trim());
      if (form.business_email.trim()) formData.append("business_email", form.business_email.trim());
      if (form.website.trim()) formData.append("website", form.website.trim());
      if (form.description.trim()) formData.append("description", form.description.trim());
      if (form.latitude.trim()) formData.append("latitude", form.latitude.trim());
      if (form.longitude.trim()) formData.append("longitude", form.longitude.trim());
      formData.append("status", form.status === "Active" ? "1" : "0");

      if (shopImage) formData.append("shop_image", shopImage);
      if (panCardImage) formData.append("pan_card_image", panCardImage);
      if (aadhaarFront) formData.append("aadhaar_front_image", aadhaarFront);
      if (aadhaarBack) formData.append("aadhaar_back_image", aadhaarBack);

      await vendorAddressService.create(selectedVendorId, formData);

      Swal.fire({
        title: "Success!",
        text: "Vendor address created successfully.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      });

      navigate(`/vendor-addresses?vendor_id=${selectedVendorId}`);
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
        text: error?.response?.data?.message || error?.message || "Failed to create address.",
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
            <Link to="/vendors" className="hover:text-slate-700">
              Vendors
            </Link>
            <span>/</span>
            <Link
              to={`/vendor-addresses${selectedVendorId ? `?vendor_id=${selectedVendorId}` : ""}`}
              className="hover:text-slate-700"
            >
              Addresses
            </Link>
            <span>/</span>
            <span className="font-medium text-slate-700">Add</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            Add Vendor Address
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Add a new store branch, address, and legal verification documents.
          </p>
        </div>

        <Link
          to={`/vendor-addresses${selectedVendorId ? `?vendor_id=${selectedVendorId}` : ""}`}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Addresses
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Vendor Selection Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
            <Users className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-800">
              Select Vendor <span className="text-red-500">*</span>
            </h2>
          </div>

          <div className="max-w-md">
            <AsyncSelect
              value={selectedVendorId}
              onChange={(val, opt) => {
                setSelectedVendorId(val);
                setSelectedVendor(opt?.data || null);
                setErrors((prev) => ({ ...prev, vendor_id: "" }));
              }}
              loadOptions={(q, page) => vendorService.getOptions(q, page)}
              placeholder="Search and select vendor..."
              searchPlaceholder="Type vendor name..."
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
            {errors.vendor_id && (
              <p className="mt-1.5 text-xs text-red-500">{errors.vendor_id}</p>
            )}
          </div>
        </div>

        {/* Address Location Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-5">
            <MapPin className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-800">
              Location & Jurisdiction
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Country */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Country <span className="text-red-500">*</span>
              </label>
              <AsyncSelect
                value={form.country_id}
                onChange={(val, opt) => {
                  handleChange("country_id", val);
                  setSelectedCountry(opt?.data || null);
                }}
                loadOptions={(q, p) => countryService.getOptions(q, p)}
                placeholder="Select Country..."
                searchPlaceholder="Search country..."
                prefixIcon={<Globe className="h-4 w-4" />}
                initialSelectedOption={
                  selectedCountry
                    ? {
                        value: String(selectedCountry.id),
                        label: selectedCountry.name,
                        subLabel: selectedCountry.code ? `Code: ${selectedCountry.code}` : undefined,
                        data: selectedCountry,
                      }
                    : undefined
                }
              />
              {errors.country_id && (
                <p className="mt-1 text-xs text-red-500">{errors.country_id}</p>
              )}
            </div>

            {/* State */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                State <span className="text-red-500">*</span>
              </label>
              <select
                value={form.state_id}
                disabled={!form.country_id || loadingStates}
                onChange={(e) => handleChange("state_id", e.target.value)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-50 disabled:text-slate-400 ${
                  errors.state_id
                    ? "border-red-400 focus:border-red-500"
                    : "border-slate-200 focus:border-blue-500"
                }`}
              >
                <option value="">
                  {loadingStates ? "Loading states..." : "-- Select State --"}
                </option>
                {states.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              {errors.state_id && (
                <p className="mt-1 text-xs text-red-500">{errors.state_id}</p>
              )}
            </div>

            {/* City */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                City <span className="text-red-500">*</span>
              </label>
              <select
                value={form.city_id}
                disabled={!form.state_id || loadingCities}
                onChange={(e) => handleChange("city_id", e.target.value)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-50 disabled:text-slate-400 ${
                  errors.city_id
                    ? "border-red-400 focus:border-red-500"
                    : "border-slate-200 focus:border-blue-500"
                }`}
              >
                <option value="">
                  {loadingCities ? "Loading cities..." : "-- Select City --"}
                </option>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {errors.city_id && (
                <p className="mt-1 text-xs text-red-500">{errors.city_id}</p>
              )}
            </div>

            {/* Delivery Zone */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Delivery Zone (Pincode) <span className="text-red-500">*</span>
              </label>
              <AsyncSelect
                value={form.delivery_zone_id}
                onChange={(val, opt) => {
                  handleChange("delivery_zone_id", val);
                  setSelectedDeliveryZone(opt?.data || null);
                }}
                loadOptions={(q, p) => deliveryZoneService.getOptions(q, p)}
                placeholder="Select Delivery Zone..."
                searchPlaceholder="Search city / pincode..."
                prefixIcon={<Building2 className="h-4 w-4" />}
                initialSelectedOption={
                  selectedDeliveryZone
                    ? {
                        value: String(selectedDeliveryZone.id),
                        label: `${selectedDeliveryZone.city_name} (${selectedDeliveryZone.pincode})`,
                        subLabel: `Pincode: ${selectedDeliveryZone.pincode}`,
                        data: selectedDeliveryZone,
                      }
                    : undefined
                }
              />
              {errors.delivery_zone_id && (
                <p className="mt-1 text-xs text-red-500">{errors.delivery_zone_id}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {/* Address 1 */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Address Line 1 (Shop / Building / Flat No.) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.address_1}
                onChange={(e) => handleChange("address_1", e.target.value)}
                placeholder="e.g. Shop No. 12, Ground Floor"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                  errors.address_1
                    ? "border-red-400 focus:border-red-500"
                    : "border-slate-200 focus:border-blue-500"
                }`}
              />
              {errors.address_1 && (
                <p className="mt-1 text-xs text-red-500">{errors.address_1}</p>
              )}
            </div>

            {/* Address 2 */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Address Line 2 (Street / Road / Area)
              </label>
              <input
                type="text"
                value={form.address_2}
                onChange={(e) => handleChange("address_2", e.target.value)}
                placeholder="e.g. Near City Mall, MG Road"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            {/* Sector */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Sector / Ward
              </label>
              <input
                type="text"
                value={form.sector}
                onChange={(e) => handleChange("sector", e.target.value)}
                placeholder="e.g. Sector 18"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            {/* Landmark */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Landmark <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.landmark}
                onChange={(e) => handleChange("landmark", e.target.value)}
                placeholder="e.g. Opposite Metro Station"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                  errors.landmark
                    ? "border-red-400 focus:border-red-500"
                    : "border-slate-200 focus:border-blue-500"
                }`}
              />
              {errors.landmark && (
                <p className="mt-1 text-xs text-red-500">{errors.landmark}</p>
              )}
            </div>
          </div>
        </div>

        {/* Contact & Branch Info */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-5">
            <Mail className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-800">
              Branch Contact & Online Details
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Business Email */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Branch Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  value={form.business_email}
                  onChange={(e) => handleChange("business_email", e.target.value)}
                  placeholder="branch@store.com"
                  className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            {/* Alternate Phone */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Branch Phone / Alternate
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={form.alternate_phone}
                  onChange={(e) => handleChange("alternate_phone", e.target.value)}
                  placeholder="e.g. +91 9876543210"
                  className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            {/* Website */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Website
              </label>
              <div className="relative">
                <Globe className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={form.website}
                  onChange={(e) => handleChange("website", e.target.value)}
                  placeholder="https://example.com"
                  className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Branch Description / Notes
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => handleChange("description", e.target.value)}
              placeholder="Provide special directions, open timings or operational details..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        {/* Legal & Tax Details */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-5">
            <Shield className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-800">
              Legal, Tax & License Details
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* PAN Number */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                PAN Number <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <CreditCard className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  maxLength={10}
                  value={form.pan_number}
                  onChange={(e) => handleChange("pan_number", e.target.value.toUpperCase())}
                  placeholder="ABCDE1234F"
                  className={`w-full uppercase rounded-xl border pl-10 pr-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                    errors.pan_number
                      ? "border-red-400 focus:border-red-500"
                      : "border-slate-200 focus:border-blue-500"
                  }`}
                />
              </div>
              {errors.pan_number && (
                <p className="mt-1 text-xs text-red-500">{errors.pan_number}</p>
              )}
            </div>

            {/* GST Number */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                GST Number
              </label>
              <input
                type="text"
                maxLength={15}
                value={form.gst_number}
                onChange={(e) => handleChange("gst_number", e.target.value.toUpperCase())}
                placeholder="22AAAAA0000A1Z5"
                className="w-full uppercase rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            {/* FSSAI Number */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                FSSAI License Number
              </label>
              <div className="relative">
                <FileText className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={form.fssai_number}
                  onChange={(e) => handleChange("fssai_number", e.target.value)}
                  placeholder="14-digit FSSAI"
                  className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            {/* FSSAI Expiry */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                FSSAI Expiry Date
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="date"
                  value={form.fssai_expiry_date}
                  onChange={(e) => handleChange("fssai_expiry_date", e.target.value)}
                  className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Verification Documents & Image Uploads */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-5">
            <ImageIcon className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-800">
              Verification Documents & Shop Photos
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Shop Image */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Shop Front Image
              </label>
              {shopPreview ? (
                <div className="relative h-36 w-full rounded-xl border border-slate-200 bg-slate-50 p-1">
                  <img
                    src={shopPreview}
                    alt="Shop preview"
                    className="h-full w-full object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => handleFileChange(null, setShopImage, setShopPreview)}
                    className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white shadow hover:bg-red-600 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <label className="flex h-36 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 text-slate-400 transition hover:border-blue-400 hover:bg-blue-50/30 cursor-pointer">
                  <Upload className="h-6 w-6" />
                  <span className="mt-1 text-xs font-medium">Upload Shop Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleFileChange(e.target.files?.[0] || null, setShopImage, setShopPreview)
                    }
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* PAN Card Image */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                PAN Card Image
              </label>
              {panPreview ? (
                <div className="relative h-36 w-full rounded-xl border border-slate-200 bg-slate-50 p-1">
                  <img
                    src={panPreview}
                    alt="PAN preview"
                    className="h-full w-full object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => handleFileChange(null, setPanCardImage, setPanPreview)}
                    className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white shadow hover:bg-red-600 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <label className="flex h-36 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 text-slate-400 transition hover:border-blue-400 hover:bg-blue-50/30 cursor-pointer">
                  <Upload className="h-6 w-6" />
                  <span className="mt-1 text-xs font-medium">Upload PAN Card</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleFileChange(e.target.files?.[0] || null, setPanCardImage, setPanPreview)
                    }
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* Aadhaar Front */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Aadhaar (Front)
              </label>
              {aadhaarFrontPreview ? (
                <div className="relative h-36 w-full rounded-xl border border-slate-200 bg-slate-50 p-1">
                  <img
                    src={aadhaarFrontPreview}
                    alt="Aadhaar front preview"
                    className="h-full w-full object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => handleFileChange(null, setAadhaarFront, setAadhaarFrontPreview)}
                    className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white shadow hover:bg-red-600 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <label className="flex h-36 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 text-slate-400 transition hover:border-blue-400 hover:bg-blue-50/30 cursor-pointer">
                  <Upload className="h-6 w-6" />
                  <span className="mt-1 text-xs font-medium">Upload Aadhaar Front</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleFileChange(
                        e.target.files?.[0] || null,
                        setAadhaarFront,
                        setAadhaarFrontPreview
                      )
                    }
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* Aadhaar Back */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Aadhaar (Back)
              </label>
              {aadhaarBackPreview ? (
                <div className="relative h-36 w-full rounded-xl border border-slate-200 bg-slate-50 p-1">
                  <img
                    src={aadhaarBackPreview}
                    alt="Aadhaar back preview"
                    className="h-full w-full object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => handleFileChange(null, setAadhaarBack, setAadhaarBackPreview)}
                    className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white shadow hover:bg-red-600 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <label className="flex h-36 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 text-slate-400 transition hover:border-blue-400 hover:bg-blue-50/30 cursor-pointer">
                  <Upload className="h-6 w-6" />
                  <span className="mt-1 text-xs font-medium">Upload Aadhaar Back</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleFileChange(
                        e.target.files?.[0] || null,
                        setAadhaarBack,
                        setAadhaarBackPreview
                      )
                    }
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>
        </div>

        {/* Status & Submit */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-slate-700">Status:</span>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="status"
                  value="Active"
                  checked={form.status === "Active"}
                  onChange={() => handleChange("status", "Active")}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-slate-700">Active</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="status"
                  value="Inactive"
                  checked={form.status === "Inactive"}
                  onChange={() => handleChange("status", "Inactive")}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-slate-700">Inactive</span>
              </label>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Link
              to={`/vendor-addresses${selectedVendorId ? `?vendor_id=${selectedVendorId}` : ""}`}
              className="flex-1 sm:flex-initial rounded-xl border border-slate-200 px-5 py-2.5 text-center text-sm font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-emerald-600 disabled:opacity-50 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {submitting ? "Saving Address..." : "Save Address"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
