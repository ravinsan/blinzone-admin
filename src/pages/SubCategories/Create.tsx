import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  FolderTree,
  Image as ImageIcon,
  Save,
  Type,
  Upload,
  X,
} from "lucide-react";
import Swal from "sweetalert2";

import { subCategoryService } from "@/services/subCategoryService";
import AsyncSelect from "@/components/ui/async-select";

export default function SubCategoryCreate() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [selectedParent, setSelectedParent] = useState<{ id: number; name: string } | null>(null);

  const [form, setForm] = useState({
    parent_id: searchParams.get("parent_id") || "",
    name: "",
    order_no: "",
    description: "",
    status: "Active",
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // If parent_id is passed in searchParams, fetch its info to populate initial option
  useEffect(() => {
    const queryParentId = searchParams.get("parent_id");
    if (queryParentId) {
      subCategoryService
        .getParentCategories()
        .then((parents) => {
          const match = parents.find((p) => String(p.id) === String(queryParentId));
          if (match) {
            setSelectedParent(match);
            setForm((prev) => ({ ...prev, parent_id: String(match.id) }));
          }
        })
        .catch((err) => console.error("Failed to load parent category:", err));
    }
  }, [searchParams]);

  const loadParentOptions = useCallback(
    (query: string, pageNum: number) => subCategoryService.getParentOptions(query, pageNum),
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

    if (file.size > 2 * 1024 * 1024) {
      Swal.fire({
        title: "File too large",
        text: "Image file size should not exceed 2MB.",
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

    if (!form.parent_id) {
      newErrors.parent_id = "Parent category selection is required.";
    }
    if (!form.name.trim()) {
      newErrors.name = "Sub category name is required.";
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
      formData.append("name", form.name.trim());
      formData.append("parent_id", form.parent_id);
      if (form.order_no.trim() !== "") {
        formData.append("order_no", form.order_no.trim());
      }
      if (form.description.trim()) {
        formData.append("description", form.description.trim());
      }
      formData.append("status", form.status === "Active" ? "1" : "0");
      if (imageFile) {
        formData.append("image", imageFile);
      }

      await subCategoryService.create(formData);

      Swal.fire({
        title: "Success!",
        text: "Sub category created successfully.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      });

      navigate(`/sub-categories?parent_id=${form.parent_id}`);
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
        text: error?.response?.data?.message || error?.message || "Failed to create sub category.",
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
            <Link to="/categories" className="hover:text-slate-700">
              Categories
            </Link>
            <span>/</span>
            <Link to="/sub-categories" className="hover:text-slate-700">
              Sub Categories
            </Link>
            <span>/</span>
            <span className="font-medium text-slate-700">Add</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            Add New Sub Category
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Create a specialized subcategory nested beneath a parent category.
          </p>
        </div>

        <Link
          to="/sub-categories"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Sub Categories
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Main Details Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-5">
            <FolderTree className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-800">
              Sub Category Information
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Parent Category */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Parent Category <span className="text-red-500">*</span>
              </label>
              <AsyncSelect
                value={form.parent_id}
                onChange={(val, opt) => {
                  handleChange("parent_id", val);
                  setSelectedParent(opt?.data || null);
                }}
                loadOptions={loadParentOptions}
                placeholder="Search or select parent category..."
                searchPlaceholder="Type parent category name..."
                prefixIcon={<FolderTree className="h-4 w-4" />}
                initialSelectedOption={
                  selectedParent
                    ? {
                        value: String(selectedParent.id),
                        label: selectedParent.name,
                        data: selectedParent,
                      }
                    : null
                }
              />
              {errors.parent_id && (
                <p className="mt-1 text-xs text-red-500">{errors.parent_id}</p>
              )}
            </div>

            {/* Name */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Sub Category Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Type className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="e.g. Hair Spa, AC Servicing, Sofa Cleaning"
                  className={`w-full rounded-xl border pl-10 pr-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                    errors.name
                      ? "border-red-400 focus:border-red-500"
                      : "border-slate-200 focus:border-blue-500"
                  }`}
                />
              </div>
              {errors.name && (
                <p className="mt-1 text-xs text-red-500">{errors.name}</p>
              )}
            </div>

            {/* Order No */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Order No (Optional)
              </label>
              <input
                type="number"
                min={0}
                value={form.order_no}
                onChange={(e) => handleChange("order_no", e.target.value)}
                placeholder="e.g. 1"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          {/* Description */}
          <div className="mt-5">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Description (Optional)
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => handleChange("description", e.target.value)}
              placeholder="Provide a short description of services included in this subcategory..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        {/* Image Upload Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-5">
            <ImageIcon className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-800">
              Sub Category Icon / Image (Optional)
            </h2>
          </div>

          <div className="max-w-md">
            {imagePreview ? (
              <div className="relative h-44 w-44 rounded-2xl border border-slate-200 bg-slate-50 p-2 shadow-inner">
                <img
                  src={imagePreview}
                  alt="Subcategory preview"
                  className="h-full w-full object-cover rounded-xl"
                />
                <button
                  type="button"
                  onClick={() => handleImageChange(null)}
                  className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-500 text-white shadow hover:bg-red-600 cursor-pointer"
                  title="Remove image"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="flex h-44 w-44 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/75 p-4 text-center transition hover:border-blue-500 hover:bg-blue-50/30 cursor-pointer">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Upload className="h-5 w-5" />
                </div>
                <div className="mt-2 text-xs font-semibold text-slate-700">
                  Upload Icon
                </div>
                <p className="mt-0.5 text-[10px] text-slate-400">
                  PNG, JPG, WEBP (Max 2MB)
                </p>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => handleImageChange(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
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
              to="/sub-categories"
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
              {submitting ? "Saving Sub Category..." : "Save Sub Category"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
