import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Globe, Save } from "lucide-react";
import Swal from "sweetalert2";

import { stateService } from "../../services/stateService";
import { countryService } from "../../services/countryService";
import type { Country } from "../../types/country";
import AsyncSelect from "../../components/ui/async-select";

export default function StateCreate() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState({
    country_id: searchParams.get("country_id") || "",
    name: "",
    code: "",
    status: "Active",
  });

  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  // Load countries for default selection or query param selection
  useEffect(() => {
    const qCountryId = searchParams.get("country_id");
    if (qCountryId) {
      countryService
        .getById(qCountryId)
        .then((country) => {
          if (country) {
            setSelectedCountry(country);
            setForm((current) => ({
              ...current,
              country_id: String(country.id),
            }));
          }
        })
        .catch((err) => console.error("Failed to load country:", err));
    } else {
      countryService
        .getAllList()
        .then((data) => {
          if (!form.country_id && data.length > 0) {
            setSelectedCountry(data[0]);
            setForm((current) => ({
              ...current,
              country_id: String(data[0].id),
            }));
          }
        })
        .catch((err) => console.error("Failed to load countries:", err));
    }
  }, [searchParams]);

  const loadCountryOptions = useCallback(
    (query: string, pageNum: number) => countryService.getOptions(query, pageNum),
    []
  );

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

    if (!form.country_id) {
      newErrors.country_id = "Please select a country.";
    }

    if (!form.name.trim()) {
      newErrors.name = "State name is required.";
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

    setSubmitting(true);
    try {
      await stateService.create(form.country_id, {
        name: form.name.trim(),
        code: form.code.trim() ? form.code.trim().toUpperCase() : null,
        status: form.status === "Active" ? 1 : 0,
      });

      await Swal.fire({
        title: "State Added!",
        text: "State has been created successfully.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      });

      navigate(`/states?country_id=${form.country_id}`);
    } catch (error: any) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: error?.message || "Failed to create state.",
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
      <div>
        <p className="text-sm text-slate-500">
          Home / States / Add State
        </p>

        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Add State
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Create a new state record for a country.
            </p>
          </div>

          <Link
            to={form.country_id ? `/states?country_id=${form.country_id}` : "/states"}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to States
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
            State Information
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Enter the details for this state.
          </p>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-2">
          {/* Country Selection */}
          <div>
            <label
              htmlFor="country_id"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Country <span className="text-red-500">*</span>
            </label>

            <AsyncSelect
              value={form.country_id}
              onChange={(val, opt) => {
                handleChange("country_id", val);
                setSelectedCountry(opt?.data || null);
              }}
              loadOptions={loadCountryOptions}
              placeholder="Search or select country..."
              searchPlaceholder="Type country name..."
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
              <p className="mt-1 text-xs text-red-500">
                {errors.country_id}
              </p>
            )}
          </div>

          {/* State Name */}
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              State Name <span className="text-red-500">*</span>
            </label>

            <input
              id="name"
              type="text"
              value={form.name}
              onChange={(event) =>
                handleChange("name", event.target.value)
              }
              placeholder="e.g. Maharashtra, California, Dubai"
              className={`h-11 w-full rounded-xl border bg-white px-3 text-sm outline-none transition ${
                errors.name
                  ? "border-red-400 focus:ring-2 focus:ring-red-100"
                  : "border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              }`}
            />

            {errors.name && (
              <p className="mt-1 text-xs text-red-500">
                {errors.name}
              </p>
            )}
          </div>

          {/* State Code */}
          <div>
            <label
              htmlFor="code"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              State Code
            </label>

            <input
              id="code"
              type="text"
              value={form.code}
              onChange={(event) =>
                handleChange("code", event.target.value)
              }
              placeholder="e.g. MH, CA, DXB"
              maxLength={20}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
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
              onChange={(event) =>
                handleChange("status", event.target.value)
              }
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 cursor-pointer"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 px-6 py-5 sm:flex-row sm:justify-end">
          <Link
            to={form.country_id ? `/states?country_id=${form.country_id}` : "/states"}
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-emerald-600 disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {submitting ? "Saving..." : "Save State"}
          </button>
        </div>
      </form>
    </div>
  );
}
