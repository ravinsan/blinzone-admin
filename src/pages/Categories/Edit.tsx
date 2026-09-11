import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import Swal from "sweetalert2";

const dummyCategories = [
  {
    id: 1,
    name: "Home Appliance",
    slug: "home-appliance",
    parent: "",
    description:
      "Home appliance repair and maintenance services.",
    status: "Active",
  },
  {
    id: 2,
    name: "AC Repair",
    slug: "ac-repair",
    parent: "Home Appliance",
    description: "Air conditioner repair and service.",
    status: "Active",
  },
  {
    id: 3,
    name: "Refrigerator",
    slug: "refrigerator",
    parent: "Home Appliance",
    description:
      "Refrigerator repair and maintenance services.",
    status: "Active",
  },
  {
    id: 4,
    name: "Washing Machine",
    slug: "washing-machine",
    parent: "Home Appliance",
    description: "Washing machine repair services.",
    status: "Active",
  },
];

export default function CategoryEdit() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [form, setForm] = useState({
    name: "",
    slug: "",
    parent: "",
    description: "",
    status: "Active",
  });

  const [errors, setErrors] = useState<
    Record<string, string>
  >({});

  useEffect(() => {
    const category = dummyCategories.find(
      (item) => item.id === Number(id)
    );

    if (category) {
      setForm({
        name: category.name,
        slug: category.slug,
        parent: category.parent,
        description: category.description,
        status: category.status,
      });
    }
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

    await Swal.fire({
      title: "Category Updated!",
      text: "Category has been updated successfully.",
      icon: "success",
      confirmButtonText: "OK",
      confirmButtonColor: "#2563eb",
    });

    navigate("/categories");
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

            <p className="mt-1 text-sm text-slate-500">
              Update category information.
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
            Modify the category details below.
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
          <div>
            <label
              htmlFor="slug"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Slug <span className="text-red-500">*</span>
            </label>

            <input
              id="slug"
              type="text"
              value={form.slug}
              onChange={(event) =>
                handleChange("slug", event.target.value)
              }
              className={`h-11 w-full rounded-xl border bg-white px-3 text-sm outline-none ${
                errors.slug
                  ? "border-red-400"
                  : "border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              }`}
            />

            {errors.slug && (
              <p className="mt-1 text-xs text-red-500">
                {errors.slug}
              </p>
            )}
          </div>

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
              <option value="">Main Category</option>
              <option value="Home Appliance">
                Home Appliance
              </option>
              <option value="Home Services">
                Home Services
              </option>
              <option value="Construction">
                Construction
              </option>
              <option value="Electrical">Electrical</option>
              <option value="Plumbing">Plumbing</option>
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
              className="w-full resize-none rounded-xl border border-slate-200 px-3 py-3 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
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
            Update Category
          </button>
        </div>
      </form>
    </div>
  );
}