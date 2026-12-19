import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Image as ImageIcon, Save, Upload, X } from "lucide-react";
import Swal from "sweetalert2";
import {
  categoryService,
  type ParentCategoryOption,
} from "@/services/categoryService";
import SlugInput from "@/components/ui/slug-input";

export default function CategoryEdit() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [form, setForm] = useState({
    name: "",
    slug: "",
    parent: "0",
    order_no: "",
    description: "",
    status: "Active",
  });

  const [parentCategories, setParentCategories] = useState<ParentCategoryOption[]>([]);
  const [hasEditedName, setHasEditedName] = useState(false);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [errors, setErrors] = useState<
    Record<string, string>
  >({});

  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  useEffect(() => {
    categoryService.getParentCategories()
      .then(setParentCategories)
      .catch((error) => {
        console.error("Failed to load parent categories:", error);
        void Swal.fire({
          title: "Error",
          text: error?.message || "Failed to load parent categories.",
          icon: "error",
          confirmButtonColor: "#2563eb",
        });
      });
  }, []);

  useEffect(() => {
    if (!id) return;

    categoryService.getById(id).then((category) => {
      if (category) {
        setForm({
          name: category.name,
          slug: category.slug,
          parent: String(category.parent_id ?? 0),
          order_no:
            category.order_no !== null && category.order_no !== undefined
              ? String(category.order_no)
              : "",
          description: category.description ?? "",
          status: category.status,
        });
        setExistingImageUrl(category.image ?? null);
      }
    });
  }, [id]);

  const handleChange = (
    field: string,
    value: string
  ) => {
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
      void Swal.fire({
        title: "Invalid file type",
        text: "Please select an image file (PNG, JPG, WEBP).",
        icon: "warning",
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      void Swal.fire({
        title: "File too large",
        text: "Category image must be less than 2MB.",
        icon: "warning",
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setErrors((current) => ({ ...current, image: "" }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!form.name.trim()) {
      newErrors.name = "Category name is required.";
    }

    if (!form.slug.trim()) {
      newErrors.slug = "Slug is required.";
    }

    if (!form.description.trim()) {
      newErrors.description = "Description is required.";
    }

    return newErrors;
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (!id) return;

    try {
      const payload = new FormData();
      payload.append("name", form.name.trim());
      payload.append("slug", form.slug.trim());
      if (form.parent !== "0") {
        payload.append("parent_id", form.parent);
      }
      if (form.order_no !== "") {
        payload.append("order_no", form.order_no);
      }
      payload.append("description", form.description.trim());
      payload.append("status", form.status === "Active" ? "1" : "0");
      if (imageFile) {
        payload.append("image", imageFile);
      }

      await categoryService.update(id, payload);

      await Swal.fire({
        title: "Category Updated!",
        text: "Category has been updated successfully.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      });

      navigate("/categories");
    } catch (error: any) {
      console.error(error);
      if (error?.errors) {
        const flat: Record<string, string> = {};
        Object.keys(error.errors).forEach((key) => {
          flat[key] = Array.isArray(error.errors[key])
            ? error.errors[key][0]
            : String(error.errors[key]);
        });
        setErrors(flat);
      }
      Swal.fire({
        title: "Error",
        text: error?.message || "Failed to update category.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-sm text-slate-500">
          Home / Categories / Edit Category
        </p>

        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Edit Category
            </h1>
          </div>

          <Link
            to="/categories"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Categories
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
            Category Information
          </h2>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-2">
          {/* Name */}
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Category Name <span className="text-red-500">*</span>
            </label>

            <input
              id="name"
              type="text"
              value={form.name}
              onChange={(event) => {
                handleChange("name", event.target.value);
                setHasEditedName(true);
              }}
              className={`h-11 w-full rounded-xl border bg-white px-3 text-sm outline-none ${
                errors.name
                  ? "border-red-400"
                  : "border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              }`}
            />

            {errors.name && (
              <p className="mt-1 text-xs text-red-500">
                {errors.name}
              </p>
            )}
          </div>

          {/* Slug */}
          <SlugInput
            id="slug"
            label="Slug"
            required
            sourceValue={form.name}
            value={form.slug}
            onChange={(value) => handleChange("slug", value)}
            placeholder="ac-repair"
            error={errors.slug}
            autoGenerate={hasEditedName}
            initialManual={false}
          />

          {/* Parent */}
          <div>
            <label
              htmlFor="parent"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Parent Category
            </label>

            <select
              id="parent"
              value={form.parent}
              onChange={(event) =>
                handleChange("parent", event.target.value)
              }
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            >
              <option value="0">----Select Category----</option>
              {parentCategories.map((category) => (
                <option key={category.id} value={String(category.id)}>
                  {category.name}
                </option>
              ))}
            </select>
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
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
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
              onChange={(event) =>
                handleChange("order_no", event.target.value)
              }
              placeholder="e.g. 1"
              className={`h-11 w-full rounded-xl border bg-white px-3 text-sm outline-none ${
                errors.order_no
                  ? "border-red-400"
                  : "border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              }`}
            />

            {errors.order_no && (
              <p className="mt-1 text-xs text-red-500">
                {errors.order_no}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="md:col-span-2">
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Description <span className="text-red-500">*</span>
            </label>

            <textarea
              id="description"
              rows={5}
              required
              value={form.description}
              onChange={(event) =>
                handleChange(
                  "description",
                  event.target.value
                )
              }
              className={`w-full resize-none rounded-xl border bg-white px-3 py-3 text-sm text-slate-700 outline-none transition ${
                errors.description
                  ? "border-red-400 focus:ring-2 focus:ring-red-100"
                  : "border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              }`}
            />

            {errors.description && (
              <p className="mt-1 text-xs text-red-500">
                {errors.description}
              </p>
            )}
          </div>
        </div>

        <div className="border-t border-slate-100 px-6 py-5">
          <div className="mb-4 flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-blue-600" />
            <h3 className="font-semibold text-slate-800">Category Image (Optional)</h3>
          </div>

          <div className="max-w-md">
            {imagePreview || existingImageUrl ? (
              <>
                <div className="relative h-44 w-44 rounded-2xl border border-slate-200 bg-slate-50 p-2">
                  <img
                    src={imagePreview || existingImageUrl || ""}
                    alt="Category preview"
                    className="h-full w-full rounded-xl object-cover"
                  />
                  {imagePreview && (
                    <button
                      type="button"
                      onClick={() => handleImageChange(null)}
                      className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-500 text-white shadow hover:bg-red-600"
                      aria-label="Remove new category image"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                {!imagePreview && (
                  <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50">
                    <Upload className="h-4 w-4" />
                    Replace image
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(event) => handleImageChange(event.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>
                )}
              </>
            ) : (
              <label className="flex h-44 w-44 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/75 p-4 text-center transition hover:border-blue-500 hover:bg-blue-50/30">
                <Upload className="h-6 w-6 text-blue-600" />
                <span className="mt-2 text-sm font-semibold text-slate-700">Upload Image</span>
                <span className="mt-1 text-xs text-slate-500">PNG, JPG, WEBP (Max 2MB)</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(event) => handleImageChange(event.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            )}
            {errors.image && <p className="mt-2 text-xs text-red-500">{errors.image}</p>}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 px-6 py-5 sm:flex-row sm:justify-end">
          <Link
            to="/categories"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-orange-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-orange-800"
          >
            <Save className="h-4 w-4" />
            Update Category
          </button>
        </div>
      </form>
    </div>
  );
}