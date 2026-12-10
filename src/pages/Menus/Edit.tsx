import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Code, Link2, ListOrdered, Save, Tag } from "lucide-react";
import Swal from "sweetalert2";
import { menuService } from "@/services/menuService";
import type { Menu } from "@/types/menu";

export default function MenuEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [parentMenus, setParentMenus] = useState<Menu[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    name: "",
    url: "",
    parent_id: "0",
    order_id: "0",
    icon: "",
    icon_name: "",
    status: "1",
  });

  useEffect(() => {
    if (!id) return;
    setLoading(true);

    Promise.all([menuService.getParentMenus(), menuService.getById(id)])
      .then(([parents, menu]) => {
        // Exclude self from parents list to prevent circular reference
        setParentMenus(parents.filter((p) => String(p.id) !== String(id)));

        if (!menu) {
          Swal.fire({
            title: "Not Found",
            text: "Menu details could not be found.",
            icon: "error",
            confirmButtonColor: "#2563eb",
          }).then(() => navigate("/menus"));
          return;
        }

        setForm({
          name: menu.name || "",
          url: menu.url || "",
          parent_id: String(menu.parent_id || 0),
          order_id: String(menu.order_id || 0),
          icon: menu.icon || "",
          icon_name: menu.icon_name || "",
          status: menu.status === "Active" ? "1" : "0",
        });
      })
      .catch((err) => {
        console.error(err);
        Swal.fire({
          title: "Error",
          text: "Failed to load menu details.",
          icon: "error",
          confirmButtonColor: "#2563eb",
        }).then(() => navigate("/menus"));
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Menu name is required.";
    if (!form.url.trim()) errs.url = "Route / URL is required.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!id || !validate()) return;

    setSubmitting(true);
    try {
      await menuService.update(id, {
        name: form.name.trim(),
        url: form.url.trim(),
        parent_id: form.parent_id,
        order_id: Number(form.order_id) || 0,
        icon: form.icon.trim() || undefined,
        icon_name: form.icon_name.trim() || undefined,
        status: form.status,
      });

      await Swal.fire({
        title: "Updated!",
        text: "Menu updated successfully.",
        icon: "success",
        confirmButtonColor: "#2563eb",
      });

      navigate("/menus");
    } catch (error: any) {
      console.error(error);
      const apiErrors = error?.response?.data?.errors;
      if (apiErrors) {
        const flat: Record<string, string> = {};
        Object.keys(apiErrors).forEach((k) => {
          flat[k] = Array.isArray(apiErrors[k]) ? apiErrors[k][0] : apiErrors[k];
        });
        setErrors(flat);
      } else {
        Swal.fire({
          title: "Error",
          text: error?.response?.data?.message || "Failed to update menu.",
          icon: "error",
          confirmButtonColor: "#2563eb",
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
              Manage User
            </span>
            <span className="text-slate-300">/</span>
            <span className="text-xs font-medium text-slate-500">Menus</span>
          </div>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Edit Menu
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Update menu configuration, routing, and order.
          </p>
        </div>

        <Link
          to="/menus"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Menus
        </Link>
      </div>

      {/* Main Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
      >
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="font-semibold text-slate-800">Menu Details</h2>
          <p className="mt-1 text-sm text-slate-500">
            Adjust the properties for this menu item.
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-slate-400">
            Loading menu details...
          </div>
        ) : (
          <div className="grid gap-6 p-6 md:grid-cols-2">
            {/* Menu Name */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Menu Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Tag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="name"
                  type="text"
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="e.g. Master, Vendors, Services"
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

            {/* Route / URL */}
            <div>
              <label
                htmlFor="url"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Route / URL <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="url"
                  type="text"
                  value={form.url}
                  onChange={(e) => handleChange("url", e.target.value)}
                  placeholder="e.g. /vendors or vendors.index"
                  className={`h-11 w-full rounded-xl border bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 ${
                    errors.url
                      ? "border-red-400 ring-2 ring-red-100"
                      : "border-slate-200"
                  }`}
                />
              </div>
              {errors.url && (
                <p className="mt-1 text-xs text-red-500">{errors.url}</p>
              )}
            </div>

            {/* Icon Name */}
            <div>
              <label
                htmlFor="icon_name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Icon Name
              </label>
              <div className="relative">
                <Code className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="icon_name"
                  type="text"
                  value={form.icon_name}
                  onChange={(e) => handleChange("icon_name", e.target.value)}
                  placeholder="e.g. Users, Settings"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Parent Menu */}
            <div>
              <label
                htmlFor="parent_id"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Parent Menu
              </label>
              <div className="relative">
                <select
                  id="parent_id"
                  value={form.parent_id}
                  onChange={(e) => handleChange("parent_id", e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 cursor-pointer"
                >
                  <option value="0">----Select Menu----</option>
                  {parentMenus.map((p) => (
                    <option key={p.id} value={String(p.id)}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Order Sequence */}
            <div>
              <label
                htmlFor="order_id"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Order Sequence
              </label>
              <div className="relative">
                <ListOrdered className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="order_id"
                  type="number"
                  min="0"
                  value={form.order_id}
                  onChange={(e) => handleChange("order_id", e.target.value)}
                  placeholder="e.g. 1"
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
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 cursor-pointer"
              >
                <option value="1">Active</option>
                <option value="0">Inactive</option>
              </select>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/50 px-6 py-4">
          <Link
            to="/menus"
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting || loading}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50 shadow-sm cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {submitting ? "Updating..." : "Update Menu"}
          </button>
        </div>
      </form>
    </div>
  );
}
