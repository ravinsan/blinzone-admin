import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  IndianRupee,
  Mail,
  MapPin,
  Phone,
  Save,
  User,
  Wrench,
} from "lucide-react";
import Swal from "sweetalert2";

import { enquiryService } from "../../services/enquiryService";
import { serviceService } from "../../services/serviceService";
import { unitService, type UnitItem } from "../../services/unitService";
import type { Service } from "../../types/service";

export default function EnquiryEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    service_id: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    preferred_date: "",
    work_type: "Residential",
    budget_min: "",
    budget_max: "",
    area: "",
    unit_id: "",
    description: "",
    status: "Pending",
  });

  const [services, setServices] = useState<Service[]>([]);
  const [units, setUnits] = useState<UnitItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    serviceService
      .getAll({ per_page: 100 })
      .then((res) => setServices(res.data || []))
      .catch((err) => console.error("Failed to load services:", err));

    unitService
      .getAll()
      .then((res) => setUnits(res))
      .catch((err) => console.error("Failed to load units:", err));
  }, []);

  useEffect(() => {
    if (!id) return;

    setLoading(true);
    enquiryService
      .getById(id)
      .then((enquiry) => {
        if (!enquiry) {
          Swal.fire({
            title: "Not Found",
            text: "Enquiry could not be found.",
            icon: "error",
            confirmButtonColor: "#2563eb",
          }).then(() => navigate("/enquiries"));
          return;
        }

        setForm({
          name: enquiry.name || "",
          phone: enquiry.phone || "",
          email: enquiry.email || "",
          service_id: enquiry.service_id ? String(enquiry.service_id) : "",
          address: enquiry.address || "",
          city: enquiry.city || "",
          state: enquiry.state || "",
          pincode: enquiry.pincode || "",
          preferred_date: enquiry.preferred_date ? enquiry.preferred_date.split("T")[0] : "",
          work_type: enquiry.work_type || "Residential",
          budget_min: enquiry.budget_min !== null && enquiry.budget_min !== undefined ? String(enquiry.budget_min) : "",
          budget_max: enquiry.budget_max !== null && enquiry.budget_max !== undefined ? String(enquiry.budget_max) : "",
          area: enquiry.area || "",
          unit_id: enquiry.unit_id ? String(enquiry.unit_id) : "",
          description: enquiry.description || "",
          status: enquiry.status || "Pending",
        });
      })
      .catch((err) => {
        console.error("Failed to load enquiry:", err);
        Swal.fire({
          title: "Error",
          text: "Failed to load enquiry details.",
          icon: "error",
          confirmButtonColor: "#2563eb",
        });
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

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

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!form.name.trim()) newErrors.name = "Customer name is required.";
    if (!form.phone.trim()) newErrors.phone = "Phone number is required.";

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
      const payload: any = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
        status: form.status,
      };

      if (form.service_id) payload.service_id = Number(form.service_id);
      if (form.preferred_date) payload.preferred_date = form.preferred_date;
      if (form.work_type) payload.work_type = form.work_type;
      if (form.budget_min) payload.budget_min = Number(form.budget_min);
      if (form.budget_max) payload.budget_max = Number(form.budget_max);
      if (form.area) payload.area = form.area.trim();
      if (form.unit_id) payload.unit_id = Number(form.unit_id);
      if (form.description.trim()) payload.description = form.description.trim();

      await enquiryService.update(id, payload);

      Swal.fire({
        title: "Updated!",
        text: "Enquiry has been updated successfully.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      }).then(() => {
        navigate("/enquiries");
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
        text: error?.message || "Failed to update enquiry. Please try again.",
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
              to="/enquiries"
              className="transition hover:text-slate-800"
            >
              Enquiries
            </Link>
            <span>/</span>
            <span className="font-medium text-slate-700">Edit Enquiry</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            Edit Enquiry #{id}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Update customer requirements, status, and service preferences.
          </p>
        </div>

        <div>
          <Link
            to="/enquiries"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Enquiries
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
            Enquiry Details
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Modify details below and save your changes.
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-slate-400">
            Loading enquiry details...
          </div>
        ) : (
          <div className="grid gap-6 p-6 md:grid-cols-2">
            {/* Customer Info */}
            <div className="md:col-span-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Customer Information
              </h3>
            </div>

            {/* Name */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Customer Name <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="name"
                  type="text"
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className={`h-11 w-full rounded-xl border bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 ${
                    errors.name ? "border-red-400 ring-2 ring-red-100" : "border-slate-200"
                  }`}
                />
              </div>

              {errors.name && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.name}
                </p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Phone Number <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  placeholder="e.g. +91 98765 43210"
                  className={`h-11 w-full rounded-xl border bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 ${
                    errors.phone ? "border-red-400 ring-2 ring-red-100" : "border-slate-200"
                  }`}
                />
              </div>

              {errors.phone && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.phone}
                </p>
              )}
            </div>

            {/* Email */}
            <div className="md:col-span-2">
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
                  placeholder="e.g. rahul@example.com"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Service Requirement */}
            <div className="md:col-span-2 pt-2 border-t border-slate-100">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Service Requirement
              </h3>
            </div>

            {/* Service Selection */}
            <div>
              <label
                htmlFor="service_id"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Requested Service
              </label>

              <div className="relative">
                <select
                  id="service_id"
                  value={form.service_id}
                  onChange={(e) => handleChange("service_id", e.target.value)}
                  className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 pr-8 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 cursor-pointer"
                >
                  <option value="">General Inquiry / Custom Service</option>
                  {services.map((s) => (
                    <option key={s.id} value={String(s.id)}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <Wrench className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>

            {/* Work Type */}
            <div>
              <label
                htmlFor="work_type"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Work Type
              </label>

              <select
                id="work_type"
                value={form.work_type}
                onChange={(e) => handleChange("work_type", e.target.value)}
                className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 pr-8 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 cursor-pointer"
              >
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
                <option value="Industrial">Industrial</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Preferred Date */}
            <div>
              <label
                htmlFor="preferred_date"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Preferred Service Date
              </label>

              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="preferred_date"
                  type="date"
                  value={form.preferred_date}
                  onChange={(e) => handleChange("preferred_date", e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Status */}
            <div>
              <label
                htmlFor="status"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Status
              </label>

              <select
                id="status"
                value={form.status}
                onChange={(e) => handleChange("status", e.target.value)}
                className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 cursor-pointer"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            {/* Budget Range */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:col-span-2">
              <div>
                <label
                  htmlFor="budget_min"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Minimum Budget (₹)
                </label>

                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="budget_min"
                    type="text"
                    value={form.budget_min}
                    onChange={(e) => handleChange("budget_min", e.target.value)}
                    placeholder="e.g. 500"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="budget_max"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Maximum Budget (₹)
                </label>

                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="budget_max"
                    type="text"
                    value={form.budget_max}
                    onChange={(e) => handleChange("budget_max", e.target.value)}
                    placeholder="e.g. 2500"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>
            </div>

            {/* Area & Unit */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:col-span-2">
              <div>
                <label
                  htmlFor="area"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Area Size (optional)
                </label>

                <input
                  id="area"
                  type="text"
                  value={form.area}
                  onChange={(e) => handleChange("area", e.target.value)}
                  placeholder="e.g. 1200"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="unit_id"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Unit
                </label>

                <select
                  id="unit_id"
                  value={form.unit_id}
                  onChange={(e) => handleChange("unit_id", e.target.value)}
                  className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 cursor-pointer"
                >
                  <option value="">None / Sq. Ft.</option>
                  {units.map((u) => (
                    <option key={u.id} value={String(u.id)}>
                      {u.name} {u.short_name ? `(${u.short_name})` : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Address Details */}
            <div className="md:col-span-2 pt-2 border-t border-slate-100">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Address & Location
              </h3>
            </div>

            {/* Street Address */}
            <div className="md:col-span-2">
              <label
                htmlFor="address"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Street Address
              </label>

              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <textarea
                  id="address"
                  rows={2}
                  value={form.address}
                  onChange={(e) => handleChange("address", e.target.value)}
                  placeholder="Building, street, landmark..."
                  className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 pt-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* City, State, Pincode */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:col-span-2">
              <div>
                <label
                  htmlFor="city"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  City
                </label>

                <input
                  id="city"
                  type="text"
                  value={form.city}
                  onChange={(e) => handleChange("city", e.target.value)}
                  placeholder="e.g. Ahmedabad"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="state"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  State
                </label>

                <input
                  id="state"
                  type="text"
                  value={form.state}
                  onChange={(e) => handleChange("state", e.target.value)}
                  placeholder="e.g. Gujarat"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="pincode"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Pincode
                </label>

                <input
                  id="pincode"
                  type="text"
                  value={form.pincode}
                  onChange={(e) => handleChange("pincode", e.target.value)}
                  placeholder="e.g. 380001"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Additional Notes / Requirements
              </label>

              <textarea
                id="description"
                rows={3}
                value={form.description}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder="Any specific requests or instructions from the customer..."
                className="w-full rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
        )}

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4">
          <Link
            to="/enquiries"
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={submitting || loading}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-emerald-600 disabled:opacity-60 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {submitting ? "Updating..." : "Update Enquiry"}
          </button>
        </div>
      </form>
    </div>
  );
}
