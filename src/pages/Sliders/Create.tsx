import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Image as ImageIcon,
  Layers,
  Save,
  Type,
  Upload,
  X,
} from "lucide-react";
import Swal from "sweetalert2";

import { sliderService } from "../../services/sliderService";

export default function SliderCreate() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    slider_type: "1",
    status: "Active",
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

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

  const handleImageChange = (file: File | null) => {
    if (!file) {
      setImageFile(null);
      setImagePreview(null);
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

    // Backend max:2048 = 2MB
    if (file.size > 2 * 1024 * 1024) {
      Swal.fire({
        title: "File too large",
        text: "Slider banner image must be less than 2MB.",
        icon: "warning",
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    setImageFile(file);
    setErrors((prev) => ({ ...prev, image: "" }));

    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!form.title.trim()) {
      newErrors.title = "Slider title is required.";
    }
    if (!form.slider_type) {
      newErrors.slider_type = "Slider placement type is required.";
    }
    if (!imageFile) {
      newErrors.image = "Slider banner image is required.";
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
      formData.append("title", form.title.trim());
      formData.append("slider_type", form.slider_type);
      formData.append("status", form.status === "Active" ? "1" : "0");
      if (imageFile) {
        formData.append("image", imageFile);
      }

      await sliderService.create(formData);

      Swal.fire({
        title: "Success!",
        text: "Slider banner created successfully.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      });

      navigate("/sliders");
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
        text: error?.response?.data?.message || error?.message || "Failed to create slider.",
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
            <Link to="/sliders" className="hover:text-slate-700">
              Sliders
            </Link>
            <span>/</span>
            <span className="font-medium text-slate-700">Add Slider</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            Add New Slider
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Upload a banner image and configure its placement on the application.
          </p>
        </div>

        <Link
          to="/sliders"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Sliders
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Slider Details Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-5">
            <Type className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-800">
              Slider Information
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Title */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Slider Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => handleChange("title", e.target.value)}
                placeholder="e.g. Festive Mega Sale 50% Off"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                  errors.title
                    ? "border-red-400 focus:border-red-500"
                    : "border-slate-200 focus:border-blue-500"
                }`}
              />
              {errors.title && (
                <p className="mt-1 text-xs text-red-500">{errors.title}</p>
              )}
            </div>

            {/* Slider Placement Type */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Placement Section <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Layers className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <select
                  value={form.slider_type}
                  onChange={(e) => handleChange("slider_type", e.target.value)}
                  className={`w-full rounded-xl border pl-10 pr-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer ${
                    errors.slider_type
                      ? "border-red-400 focus:border-red-500"
                      : "border-slate-200 focus:border-blue-500"
                  }`}
                >
                  <option value="1">Top Slider (Home Main Carousel)</option>
                  <option value="2">Middle Slider (Category / Promotion Strip)</option>
                  <option value="3">Bottom Slider (Footer Banner / Brand Showcase)</option>
                </select>
              </div>
              {errors.slider_type && (
                <p className="mt-1 text-xs text-red-500">{errors.slider_type}</p>
              )}
            </div>
          </div>
        </div>

        {/* Banner Image Upload Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-5">
            <ImageIcon className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-800">
              Banner Image <span className="text-red-500">*</span>
            </h2>
          </div>

          <div className="max-w-xl">
            {imagePreview ? (
              <div className="relative h-56 w-full rounded-2xl border border-slate-200 bg-slate-50 p-2 shadow-inner">
                <img
                  src={imagePreview}
                  alt="Banner preview"
                  className="h-full w-full object-cover rounded-xl"
                />
                <button
                  type="button"
                  onClick={() => handleImageChange(null)}
                  className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-500 text-white shadow-md hover:bg-red-600 cursor-pointer"
                  title="Remove image"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label
                className={`flex h-56 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-slate-50/75 p-6 text-center transition hover:border-blue-500 hover:bg-blue-50/30 cursor-pointer ${
                  errors.image ? "border-red-300" : "border-slate-300"
                }`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <Upload className="h-6 w-6" />
                </div>
                <div className="mt-3 text-sm font-semibold text-slate-700">
                  Click to upload or drag & drop banner
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  PNG, JPG, WEBP (Recommended: 1920x600 for Top, max 2MB)
                </p>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => handleImageChange(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            )}
            {errors.image && (
              <p className="mt-2 text-xs text-red-500">{errors.image}</p>
            )}
          </div>
        </div>

        {/* Status & Actions */}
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
              to="/sliders"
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
              {submitting ? "Saving Slider..." : "Save Slider"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
