import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import Swal from "sweetalert2";
import {
  categoryService,
  type ParentCategoryOption,
} from "@/services/categoryService";
import SlugInput from "@/components/ui/slug-input";

export default function CategoryCreate() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    slug: "",
    parent: "0",
    order_no: "",
    description: "",
    status: "Active",
  });

  const [parentCategories, setParentCategories] = useState<ParentCategoryOption[]>([]);

  const [errors, setErrors] = useState<
    Record<string, string>
  >({});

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

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!form.name.trim()) {
      newErrors.name = "Category name is required.";
    }

    if (!form.slug.trim()) {
      newErrors.slug = "Slug is required.";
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

    try {
      await categoryService.create({
        name: form.name.trim(),
        slug: form.slug.trim(),
        ...(form.parent !== "0" && { parent_id: Number(form.parent) }),
        order_no: form.order_no !== "" ? Number(form.order_no) : null,
        description: form.description,
        status: form.status === "Active" ? 1 : 0,
      });

      await Swal.fire({
        title: "Category Added!",
        text: "Category has been created successfully.",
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
        text: error?.message || "Failed to create category.",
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
          Home / Categories / Add Category
        </p>

        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Add Category
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Create a new service category.
            </p>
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

          <p className="mt-1 text-sm text-slate-500">
            Enter the basic information for this category.
          </p>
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
              onChange={(event) =>
                handleChange("name", event.target.value)
              }
              placeholder="e.g. AC Repair"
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
            autoGenerate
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
              className={`h-11 w-full rounded-xl border bg-white px-3 text-sm outline-none transition ${
                errors.order_no
                  ? "border-red-400 focus:ring-2 focus:ring-red-100"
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
              Description
            </label>

            <textarea
              id="description"
              rows={5}
              value={form.description}
              onChange={(event) =>
                handleChange(
                  "description",
                  event.target.value
                )
              }
              placeholder="Enter category description..."
              className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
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
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-emerald-600"
          >
            <Save className="h-4 w-4" />
            Save Category
          </button>
        </div>
      </form>
    </div>
  );
}