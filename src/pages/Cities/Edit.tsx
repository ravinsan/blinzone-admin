import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Building2, Globe, MapPin, Save } from "lucide-react";
import Swal from "sweetalert2";

import { cityService } from "../../services/cityService";
import { stateService } from "../../services/stateService";
import { countryService } from "../../services/countryService";
import type { Country } from "../../types/country";
import type { State } from "../../types/state";
import AsyncSelect from "../../components/ui/async-select";

export default function CityEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState({
    country_id: searchParams.get("country_id") || "",
    state_id: searchParams.get("state_id") || "",
    name: "",
    status: "Active",
  });

  const [countries, setCountries] = useState<Country[]>([]);
  const [states, setStates] = useState<State[]>([]);
  const [loadingStates, setLoadingStates] = useState(false);
  const [selectedCountryState, setSelectedCountryState] = useState<Country | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 1. Load initial countries list
  useEffect(() => {
    countryService
      .getAllList()
      .then((data) => {
        setCountries(data);
        const queryCountryId = searchParams.get("country_id");
        if (queryCountryId && data.some((c) => String(c.id) === queryCountryId)) {
          const found = data.find((c) => String(c.id) === queryCountryId);
          if (found) setSelectedCountryState(found);
        }
      })
      .catch((err) => console.error("Failed to load countries:", err));
  }, []);

  // 2. Load existing city data
  useEffect(() => {
    if (!id) return;

    const stateId = searchParams.get("state_id") || form.state_id;
    if (!stateId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    cityService
      .getById(id, stateId)
      .then((city) => {
        if (!city) {
          Swal.fire({
            title: "Not Found",
            text: "City details could not be found.",
            icon: "error",
            confirmButtonColor: "#2563eb",
          }).then(() => navigate("/cities"));
          return;
        }

        setForm((prev) => ({
          ...prev,
          state_id: String(city.state_id),
          name: city.name || "",
          status: city.status || "Active",
        }));
      })
      .catch((err) => {
        console.error("Failed to load city details:", err);
        Swal.fire({
          title: "Error",
          text: "Failed to load city details.",
          icon: "error",
          confirmButtonColor: "#2563eb",
        });
      })
      .finally(() => setLoading(false));
  }, [id]);

  // 3. Load states when country_id changes
  useEffect(() => {
    if (!form.country_id) {
      setStates([]);
      return;
    }

    setLoadingStates(true);
    stateService
      .getByCountry(form.country_id)
      .then((data) => {
        setStates(data);
      })
      .catch((err) => console.error("Failed to load states:", err))
      .finally(() => setLoadingStates(false));
  }, [form.country_id]);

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

    if (!form.state_id) {
      newErrors.state_id = "State is required.";
    }

    if (!form.name.trim()) {
      newErrors.name = "City name is required.";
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

    if (!id || !form.state_id) return;

    setSubmitting(true);

    try {
      await cityService.update(id, form.state_id, {
        name: form.name.trim(),
        status: form.status === "Active" ? 1 : 0,
      });

      Swal.fire({
        title: "Updated!",
        text: "City details have been updated successfully.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      }).then(() => {
        navigate(`/cities?country_id=${form.country_id}&state_id=${form.state_id}`);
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
        text: error?.message || "Failed to update city. Please try again.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCountry = countries.find((c) => String(c.id) === String(form.country_id));

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-slate-500">
            <Link
              to="/cities"
              className="transition hover:text-slate-800"
            >
              Cities
            </Link>
            <span>/</span>
            <span className="font-medium text-slate-700">Edit City</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            Edit City #{id}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Update city information and status.
          </p>
        </div>

        <div>
          <Link
            to={`/cities${
              form.country_id ? `?country_id=${form.country_id}` : ""
            }${form.state_id ? `&state_id=${form.state_id}` : ""}`}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Cities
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
            Edit City Details
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Modify details below and save your changes.
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-slate-400">
            Loading city details...
          </div>
        ) : (
          <div className="grid gap-6 p-6 md:grid-cols-2">
            {/* Country */}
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
                  if (opt?.data) setSelectedCountryState(opt.data);
                }}
                loadOptions={loadCountryOptions}
                placeholder="Search or select country..."
                searchPlaceholder="Type country name..."
                prefixIcon={<Globe className="h-4 w-4" />}
                initialSelectedOption={
                  selectedCountryState || selectedCountry
                    ? {
                        value: String(
                          (selectedCountryState || selectedCountry)?.id
                        ),
                        label:
                          (selectedCountryState || selectedCountry)?.name ||
                          "",
                        subLabel:
                          (selectedCountryState || selectedCountry)?.code ||
                          undefined,
                        data: selectedCountryState || selectedCountry,
                      }
                    : null
                }
              />

              {errors.country_id && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.country_id}
                </p>
              )}
            </div>

            {/* State */}
            <div>
              <label
                htmlFor="state_id"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                State <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <select
                  id="state_id"
                  value={form.state_id}
                  onChange={(e) => handleChange("state_id", e.target.value)}
                  disabled={loadingStates || states.length === 0}
                  className={`h-11 w-full appearance-none rounded-xl border bg-white px-3 pr-8 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60 cursor-pointer ${
                    errors.state_id ? "border-red-400 ring-2 ring-red-100" : "border-slate-200"
                  }`}
                >
                  {states.length === 0 ? (
                    <option value="">
                      {loadingStates ? "Loading states..." : "No states available"}
                    </option>
                  ) : (
                    states.map((s) => (
                      <option key={s.id} value={String(s.id)}>
                        {s.name} {s.code ? `(${s.code})` : ""}
                      </option>
                    ))
                  )}
                </select>
                <MapPin className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>

              {errors.state_id && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.state_id}
                </p>
              )}
            </div>

            {/* City Name */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                City Name <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="name"
                  type="text"
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="e.g. Mumbai, New York, London"
                  className={`h-11 w-full rounded-xl border bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 ${
                    errors.name
                      ? "border-red-400 ring-2 ring-red-100"
                      : "border-slate-200"
                  }`}
                />
              </div>

              {errors.name && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.name}
                </p>
              )}
            </div>

            {/* Status */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Status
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
            to={`/cities${
              form.country_id ? `?country_id=${form.country_id}` : ""
            }${form.state_id ? `&state_id=${form.state_id}` : ""}`}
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
            {submitting ? "Updating..." : "Update City"}
          </button>
        </div>
      </form>
    </div>
  );
}
