import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, FolderTree, KeyRound, Link2, Save } from "lucide-react";
import Swal from "sweetalert2";
import { permissionService } from "../../services/permissionService";
import { menuService } from "../../services/menuService";
import type { Menu } from "../../types/menu";

export default function PermissionEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [parentMenus, setParentMenus] = useState<Menu[]>([]);
  const [subMenus, setSubMenus] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    name: "",
    url: "",
    menu_id: "",
    sub_menu_id: "",
    status: "1",
  });

  useEffect(() => {
    if (!id) return;
    setLoading(true);

    Promise.all([
      menuService.getParentMenus(),
      permissionService.getById(id),
    ])
      .then(async ([parents, perm]) => {
        setParentMenus(parents);

        if (!perm) {
          Swal.fire({
            title: "Not Found",
            text: "Permission details could not be found.",
            icon: "error",
            confirmButtonColor: "#2563eb",
          }).then(() => navigate("/permissions"));
          return;
        }

        setForm({
          name: perm.name || "",
          url: perm.url || "",
          menu_id: String(perm.menu_id || ""),
          sub_menu_id: perm.sub_menu_id ? String(perm.sub_menu_id) : "",
          status: perm.status === "Active" ? "1" : "0",
        });

        if (perm.menu_id) {
          try {
            const subs = await permissionService.getSubMenusByParent(perm.menu_id);
            setSubMenus(subs);
          } catch {
            setSubMenus([]);
          }
        }
      })
      .catch((err) => {
        console.error(err);
        Swal.fire({
          title: "Error",
          text: "Failed to load permission details.",
          icon: "error",
          confirmButtonColor: "#2563eb",
        }).then(() => navigate("/permissions"));
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleChange = async (field: string, value: string) => {
    setForm((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === "menu_id") {
        updated.sub_menu_id = "";
      }
      return updated;
    });
    setErrors((prev) => ({ ...prev, [field]: "" }));

    if (field === "menu_id") {
      if (value) {
        try {
          const subs = await permissionService.getSubMenusByParent(value);
          setSubMenus(subs);
        } catch {
          setSubMenus([]);
        }
      } else {
        setSubMenus([]);
      }
    }
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Permission name is required.";
    if (!form.url.trim()) errs.url = "Route / URL is required.";
    if (!form.menu_id) errs.menu_id = "Please select a parent menu.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!id || !validate()) return;

    setSubmitting(true);
    try {
      await permissionService.update(id, {
        name: form.name.trim(),
        url: form.url.trim(),
        menu_id: form.menu_id,
        sub_menu_id: form.sub_menu_id ? form.sub_menu_id : null,
        status: form.status,
      });

      await Swal.fire({
        title: "Updated!",
        text: "Permission updated successfully.",
        icon: "success",
        confirmButtonColor: "#2563eb",
      });

      navigate("/permissions");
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
          text: error?.response?.data?.message || "Failed to update permission.",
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
            <span className="text-xs font-medium text-slate-500">Permissions</span>
          </div>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Edit Permission
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Modify capability details and target menu linkages.
          </p>
        </div>

        <Link
          to="/permissions"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Permissions
        </Link>
      </div>

      {/* Main Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
      >
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="font-semibold text-slate-800">Permission Details</h2>
          <p className="mt-1 text-sm text-slate-500">
            Update permission credentials and menu association.
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-slate-400">
            Loading permission details...
          </div>
        ) : (
          <div className="grid gap-6 p-6 md:grid-cols-2">
            {/* Permission Name */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Permission Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="name"
                  type="text"
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="e.g. vendors.view, services.create"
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

            {/* Parent Menu */}
            <div>
              <label
                htmlFor="menu_id"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Parent Menu <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  id="menu_id"
                  value={form.menu_id}
                  onChange={(e) => handleChange("menu_id", e.target.value)}
                  className={`h-11 w-full appearance-none rounded-xl border bg-white px-3 pr-8 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 cursor-pointer ${
                    errors.menu_id ? "border-red-400 ring-2 ring-red-100" : "border-slate-200"
                  }`}
                >
                  <option value="">Select Parent Menu...</option>
                  {parentMenus.map((p) => (
                    <option key={p.id} value={String(p.id)}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <FolderTree className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
              {errors.menu_id && (
                <p className="mt-1 text-xs text-red-500">{errors.menu_id}</p>
              )}
            </div>

            {/* Sub Menu */}
            <div>
              <label
                htmlFor="sub_menu_id"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Sub Menu <span className="text-xs text-slate-400 font-normal">(optional)</span>
              </label>
              <div className="relative">
                <select
                  id="sub_menu_id"
                  value={form.sub_menu_id}
                  onChange={(e) => handleChange("sub_menu_id", e.target.value)}
                  disabled={!form.menu_id}
                  className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 pr-8 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 cursor-pointer disabled:bg-slate-50 disabled:text-slate-400"
                >
                  <option value="">
                    {!form.menu_id
                      ? "Select parent menu first..."
                      : subMenus.length === 0
                      ? "None (No submenus under this menu)"
                      : "Select a Sub Menu..."}
                  </option>
                  {subMenus.map((sm) => (
                    <option key={sm.id} value={String(sm.id)}>
                      {sm.name}
                    </option>
                  ))}
                </select>
                <FolderTree className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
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
            to="/permissions"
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
            {submitting ? "Updating..." : "Update Permission"}
          </button>
        </div>
      </form>
    </div>
  );
}
