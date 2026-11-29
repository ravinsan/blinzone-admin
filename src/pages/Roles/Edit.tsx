import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, Shield } from "lucide-react";
import Swal from "sweetalert2";
import { roleService } from "../../services/roleService";
import type { Role } from "../../types/role";

export default function RoleEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);
  const [selectedRoleLevels, setSelectedRoleLevels] = useState<string[]>([]);
  const [roleName, setRoleName] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!id) return;
    setLoading(true);

    roleService
      .getById(id)
      .then((data) => {
        if (!data.role) {
          Swal.fire({
            title: "Not Found",
            text: "Role details could not be found.",
            icon: "error",
            confirmButtonColor: "#2563eb",
          }).then(() => navigate("/roles"));
          return;
        }

        setRoleName(data.role.name || "");
        setAvailableRoles(data.allRoles || []);

        if (data.role.role_level) {
          const levels = String(data.role.role_level)
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
          setSelectedRoleLevels(levels);
        }
      })
      .catch((err) => {
        console.error(err);
        Swal.fire({
          title: "Error",
          text: "Failed to load role details.",
          icon: "error",
          confirmButtonColor: "#2563eb",
        }).then(() => navigate("/roles"));
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleRoleLevelToggle = (levelId: string) => {
    setSelectedRoleLevels((prev) =>
      prev.includes(levelId) ? prev.filter((r) => r !== levelId) : [...prev, levelId]
    );
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!roleName.trim()) errs.role = "Role name is required.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!id || !validate()) return;

    setSubmitting(true);
    try {
      await roleService.update(id, {
        role: roleName.trim(),
        role_level: selectedRoleLevels,
      });

      await Swal.fire({
        title: "Updated!",
        text: "Role has been updated successfully.",
        icon: "success",
        confirmButtonColor: "#2563eb",
      });

      navigate("/roles");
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
          text: error?.response?.data?.message || "Failed to update role.",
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
            <span className="text-xs font-medium text-slate-500">Roles</span>
          </div>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Edit Role
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Modify role attributes and reporting level structure.
          </p>
        </div>

        <Link
          to="/roles"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Roles
        </Link>
      </div>

      {/* Main Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
      >
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="font-semibold text-slate-800">Role Details</h2>
          <p className="mt-1 text-sm text-slate-500">
            Update role name and supervisory permissions.
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-slate-400">
            Loading role details...
          </div>
        ) : (
          <div className="p-6 space-y-6">
            {/* Role Name */}
            <div className="max-w-md">
              <label
                htmlFor="role"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Role Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Shield className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="role"
                  type="text"
                  value={roleName}
                  onChange={(e) => {
                    setRoleName(e.target.value);
                    setErrors((prev) => ({ ...prev, role: "" }));
                  }}
                  placeholder="e.g. Manager, Support Specialist"
                  className={`h-11 w-full rounded-xl border bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 ${
                    errors.role
                      ? "border-red-400 ring-2 ring-red-100"
                      : "border-slate-200"
                  }`}
                />
              </div>
              {errors.role && (
                <p className="mt-1 text-xs text-red-500">{errors.role}</p>
              )}
            </div>

            {/* Role Hierarchy Level Checkboxes */}
            {availableRoles.length > 0 && (
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Reporting Head Access Level
                </label>
                <p className="mb-3 text-xs text-slate-500">
                  Select which roles this role has authority to supervise or report under.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {availableRoles.map((r) => {
                    const isChecked = selectedRoleLevels.includes(String(r.id));
                    return (
                      <label
                        key={r.id}
                        onClick={() => handleRoleLevelToggle(String(r.id))}
                        className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition select-none ${
                          isChecked
                            ? "border-blue-500 bg-blue-50/40 text-blue-900"
                            : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm font-medium">{r.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/50 px-6 py-4">
          <Link
            to="/roles"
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
            {submitting ? "Updating..." : "Update Role"}
          </button>
        </div>
      </form>
    </div>
  );
}
