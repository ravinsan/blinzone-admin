import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, Save, Truck } from "lucide-react";
import Swal from "sweetalert2";

import { deliveryZoneService } from "../../services/deliveryZoneService";

export default function DeliveryZoneEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [form, setForm] = useState({
    city_name: "",
    pincode: "",
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load existing delivery zone
  useEffect(() => {
    if (!id) return;

    setLoading(true);
    deliveryZoneService
      .getById(id)
      .then((zone) => {
        if (!zone) {
          Swal.fire({
            title: "Not Found",
            text: "Delivery zone could not be found.",
            icon: "error",
            confirmButtonColor: "#2563eb",
          }).then(() => navigate("/delivery-zones"));
          return;
        }

        setForm({
          city_name: zone.city_name || "",
          pincode: String(zone.pincode || ""),
        });
      })
      .catch((err) => {
        console.error("Failed to load delivery zone:", err);
        Swal.fire({
          title: "Error",
          text: "Failed to load delivery zone details.",
          icon: "error",
          confirmButtonColor: "#2563eb",
        });
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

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

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!form.city_name.trim()) {
      newErrors.city_name = "City name is required.";
    }

    if (!form.pincode.trim()) {
      newErrors.pincode = "Pincode is required.";
    } else if (isNaN(Number(form.pincode)) || !Number.isInteger(Number(form.pincode))) {
      newErrors.pincode = "Pincode must be a valid integer.";
    }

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
      await deliveryZoneService.update(id, {
        city_name: form.city_name.trim(),
        pincode: Number(form.pincode),
      });

      Swal.fire({
        title: "Updated!",
        text: "Delivery zone has been updated successfully.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      }).then(() => {
        navigate("/delivery-zones");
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
        text: error?.message || "Failed to update delivery zone. Please try again.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-slate-500">
            <Link
              to="/delivery-zones"
              className="transition hover:text-slate-800"
            >
              Delivery Zones
            </Link>
            <span>/</span>
            <span className="font-medium text-slate-700">Edit Zone</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            Edit Delivery Zone #{id}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Update serviceable city name and pincode.
          </p>
        </div>

        <div>
          <Link
            to="/delivery-zones"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Zones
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
            Edit Delivery Zone Details
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Modify details below and save your changes.
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-slate-400">
            Loading delivery zone details...
          </div>
        ) : (
          <div className="grid gap-6 p-6 md:grid-cols-2">
            {/* City Name */}
            <div>
              <label
                htmlFor="city_name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                City Name <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <Truck className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="city_name"
                  type="text"
                  value={form.city_name}
                  onChange={(e) => handleChange("city_name", e.target.value)}
                  placeholder="e.g. Mumbai, Ahmedabad, Surat"
                  className={`h-11 w-full rounded-xl border bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 ${
                    errors.city_name
                      ? "border-red-400 ring-2 ring-red-100"
                      : "border-slate-200"
                  }`}
                />
              </div>

              {errors.city_name && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.city_name}
                </p>
              )}
            </div>

            {/* Pincode */}
            <div>
              <label
                htmlFor="pincode"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Pincode <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="pincode"
                  type="text"
                  inputMode="numeric"
                  value={form.pincode}
                  onChange={(e) => handleChange("pincode", e.target.value)}
                  placeholder="e.g. 380001, 400001"
                  className={`h-11 w-full rounded-xl border bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 ${
                    errors.pincode
                      ? "border-red-400 ring-2 ring-red-100"
                      : "border-slate-200"
                  }`}
                />
              </div>

              {errors.pincode && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.pincode}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4">
          <Link
            to="/delivery-zones"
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
            {submitting ? "Updating..." : "Update Delivery Zone"}
          </button>
        </div>
      </form>
    </div>
  );
}
