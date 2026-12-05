import { useCallback, useEffect, useState, type FormEvent, type ChangeEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  FolderTree,
  Image as ImageIcon,
  Save,
  Tag,
  Type,
  Upload,
  X,
} from "lucide-react";
import Swal from "sweetalert2";

import { subCategoryService } from "@/services/subCategoryService";
import AsyncSelect from "@/components/ui/async-select";

export default function SubCategoryEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [selectedParent, setSelectedParent] = useState<{ id: number; name: string } | null>(null);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    parent_id: "",
    name: "",
    order_no: "",
    description: "",
    status: "Active",
  });

  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!id) return;

    setLoading(true);

    Promise.all([
      subCategoryService.getParentCategories(),
      subCategoryService.getById(Number(id)),
    ])
      .then(([parents, subCategory]) => {
        if (!subCategory) {
          Swal.fire({
            title: "Not Found",
            text: "Subcategory details could not be found.",
            icon: "error",
            confirmButtonColor: "#2563eb",
          }).then(() => navigate("/sub-categories"));
          return;
        }

        const matchParent = parents.find(
          (p) => String(p.id) === String(subCategory.parent_id)
        );
        if (matchParent) {
          setSelectedParent(matchParent);
        } else if (subCategory.parent) {
          setSelectedParent({
            id: subCategory.parent.id,
            name: subCategory.parent.name,
          });
        }

        setForm({
          parent_id: subCategory.parent_id ? String(subCategory.parent_id) : "",
          name: subCategory.name || "",
          order_no:
            subCategory.order_no !== null && subCategory.order_no !== undefined
              ? String(subCategory.order_no)
              : "",
          description: subCategory.description || "",
          status: subCategory.status || "Active",
        });

        if (subCategory.image) {
          setExistingImageUrl(subCategory.image);
        }
      })
      .catch((err) => {
        console.error("Failed to load subcategory data:", err);
        Swal.fire({
          title: "Error",
          text: "Failed to load subcategory data.",
          icon: "error",
          confirmButtonColor: "#2563eb",
        }).then(() => navigate("/sub-categories"));
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id, navigate]);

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

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        Swal.fire({
          title: "File Too Large",
          text: "Image size must not exceed 2MB.",
          icon: "warning",
          confirmButtonColor: "#2563eb",
        });
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleRemoveNewImage = () => {
    setImageFile(null);
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
      setImagePreview(null);
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!form.parent_id) {
      newErrors.parent_id = "Please select a parent category.";
    }

    if (!form.name.trim()) {
      newErrors.name = "Subcategory name is required.";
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
      const payload = new FormData();
      payload.append("parent_id", String(form.parent_id));
      payload.append("name", form.name.trim());
      if (form.order_no.trim() !== "") {
        payload.append("order_no", form.order_no.trim());
      }
      if (form.description.trim()) {
        payload.append("description", form.description.trim());
      }
      payload.append("status", form.status === "Active" ? "1" : "0");

      if (imageFile) {
        payload.append("image", imageFile);
      }

      await subCategoryService.update(Number(id), payload);

      await Swal.fire({
        title: "Sub Category Updated",
        text: "Subcategory has been updated successfully.",
        icon: "success",
        confirmButtonColor: "#2563eb",
      });

      navigate("/sub-categories");
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        "An unexpected error occurred while updating the subcategory.";

      Swal.fire({
        title: "Update Failed",
        text: message,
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
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
              Master
            </span>
            <span className="text-slate-300">/</span>
            <span className="text-xs font-medium text-slate-500">
              Sub Categories
            </span>
          </div>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Edit Sub Category
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Modify subcategory information, parent assignment, and image.
          </p>
        </div>

        <Link
          to="/sub-categories"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Sub Categories
        </Link>
      </div>

      {/* Main Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="font-semibold text-slate-800">
            Sub Category Information
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Select parent category and adjust subcategory name, description and status.
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-slate-400">
            Loading subcategory details...
          </div>
        ) : (
          <div className="grid gap-6 p-6 md:grid-cols-2">
            {/* Parent Category Selection */}
            <div className="md:col-span-2">
              <label
                htmlFor="parent_id"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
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
                <p className="mt-1 text-xs text-red-500">
                  {errors.parent_id}
                </p>
              )}
            </div>

            {/* Sub Category Name */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Sub Category Name <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <Tag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="name"
                  type="text"
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="e.g. AC Repair, Hair Spa, Deep Cleaning"
                  className={`h-11 w-full rounded-xl border bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 ${
                    errors.name
                      ? "border-red-400 ring-2 ring-red-100"
                      : "border-slate-200"
                  }`}
                />
              </div>

              {errors.name && (
                <p className="mt-1 text-xs text-red-500">{errors.name}</p>
              )}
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
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            {/* Order No */}
            <div>
              <label
                htmlFor="order_no"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Order No
              </label>

              <input
                id="order_no"
                type="number"
                min={0}
                value={form.order_no}
                onChange={(e) => handleChange("order_no", e.target.value)}
                placeholder="e.g. 1"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Description <span className="text-xs text-slate-400 font-normal">(optional)</span>
              </label>

              <div className="relative">
                <Type className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <textarea
                  id="description"
                  rows={3}
                  value={form.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  placeholder="Brief description about what services fall into this subcategory..."
                  className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Image Upload & Preview */}
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Sub Category Image
              </label>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                {/* File picker */}
                <label className="relative flex flex-col items-center justify-center w-full sm:w-64 h-36 border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-2xl cursor-pointer bg-slate-50/50 hover:bg-blue-50/30 transition p-4 text-center">
                  <Upload className="h-6 w-6 text-slate-400 mb-2" />
                  <span className="text-xs font-semibold text-slate-600">
                    Upload New Image
                  </span>
                  <span className="text-[11px] text-slate-400 mt-0.5">
                    PNG, JPG, WEBP up to 2MB
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>

                {/* Previews */}
                <div className="flex items-center gap-4">
                  {imagePreview ? (
                    <div className="relative h-36 w-36 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm">
                      <img
                        src={imagePreview}
                        alt="New Preview"
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={handleRemoveNewImage}
                        className="absolute right-2 top-2 rounded-full bg-red-600 p-1 text-white shadow-md hover:bg-red-700 transition"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                      <span className="absolute bottom-2 left-2 rounded bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white">
                        New Image
                      </span>
                    </div>
                  ) : existingImageUrl ? (
                    <div className="relative h-36 w-36 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm">
                      <img
                        src={existingImageUrl}
                        alt="Current Subcategory"
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "https://placehold.co/150x150?text=No+Image";
                        }}
                      />
                      <span className="absolute bottom-2 left-2 rounded bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white">
                        Current Image
                      </span>
                    </div>
                  ) : (
                    <div className="flex h-36 w-36 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 text-slate-400">
                      <ImageIcon className="h-8 w-8 stroke-[1.5]" />
                      <span className="mt-1 text-[11px]">No Image</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/50 px-6 py-4 rounded-b-2xl">
          <Link
            to="/sub-categories"
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={submitting || loading}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50 shadow-sm"
          >
            <Save className="h-4 w-4" />
            {submitting ? "Updating..." : "Update Sub Category"}
          </button>
        </div>
      </form>
    </div>
  );
}
