import { useEffect, useState, type FormEvent, type ChangeEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Lock, Mail, Phone, Save, Shield, Upload, UserRound, X } from "lucide-react";
import Swal from "sweetalert2";
import { userService } from "../../services/userService";
import { roleService } from "../../services/roleService";
import type { Role } from "../../types/role";

export default function UserCreate() {
  const navigate = useNavigate();

  const [roles, setRoles] = useState<Role[]>([]);
  const [loadingRoles, setLoadingRoles] = useState(true);

  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    password_confirmation: "",
    role_id: "",
    reporting_head_id: "",
    status: "1",
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    roleService
      .getAll()
      .then((res) => {
        setRoles(res.data);
        if (res.data.length > 0 && !form.role_id) {
          setForm((prev) => ({ ...prev, role_id: String(res.data[0].id) }));
        }
      })
      .catch((err) => console.error("Failed to load roles:", err))
      .finally(() => setLoadingRoles(false));
  }, []);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        Swal.fire({
          title: "File Too Large",
          text: "Profile picture must not exceed 2MB.",
          icon: "warning",
          confirmButtonColor: "#2563eb",
        });
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Full name is required.";
    if (!form.email.trim()) errs.email = "Email address is required.";
    if (!form.mobile.trim()) {
      errs.mobile = "Mobile number is required.";
    } else if (!/^\d{10}$/.test(form.mobile.trim())) {
      errs.mobile = "Mobile must be a 10-digit number.";
    }
    if (!form.password) {
      errs.password = "Password is required.";
    } else if (form.password.length < 6) {
      errs.password = "Password must be at least 6 characters.";
    }
    if (form.password !== form.password_confirmation) {
      errs.password_confirmation = "Password confirmation does not match.";
    }
    if (!form.role_id) errs.role_id = "Please select an assigned role.";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append("name", form.name.trim());
      payload.append("email", form.email.trim());
      payload.append("mobile", form.mobile.trim());
      payload.append("password", form.password);
      payload.append("password_confirmation", form.password_confirmation);
      payload.append("role_id", form.role_id);
      if (form.reporting_head_id) {
        payload.append("reporting_head_id", form.reporting_head_id);
      }
      payload.append("status", form.status);

      if (imageFile) {
        payload.append("profile_picture", imageFile);
      }

      await userService.create(payload);

      await Swal.fire({
        title: "Success!",
        text: "User created successfully.",
        icon: "success",
        confirmButtonColor: "#2563eb",
      });

      navigate("/users");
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
          text: error?.response?.data?.message || "Failed to create user.",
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
            <span className="text-xs font-medium text-slate-500">Users</span>
          </div>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Create User
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Register a new system user, assign permissions role, and create login credentials.
          </p>
        </div>

        <Link
          to="/users"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Users
        </Link>
      </div>

      {/* Main Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
      >
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="font-semibold text-slate-800">User Information</h2>
          <p className="mt-1 text-sm text-slate-500">
            Enter account credentials, contact information, and assigned role.
          </p>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-2">
          {/* Name */}
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Full Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="name"
                type="text"
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="e.g. John Doe"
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

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Email Address <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="e.g. user@blinzone.com"
                className={`h-11 w-full rounded-xl border bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 ${
                  errors.email
                    ? "border-red-400 ring-2 ring-red-100"
                    : "border-slate-200"
                }`}
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-red-500">{errors.email}</p>
            )}
          </div>

          {/* Mobile */}
          <div>
            <label
              htmlFor="mobile"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Mobile Number (10 Digits) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="mobile"
                type="text"
                value={form.mobile}
                onChange={(e) => handleChange("mobile", e.target.value)}
                placeholder="e.g. 9876543210"
                className={`h-11 w-full rounded-xl border bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 ${
                  errors.mobile
                    ? "border-red-400 ring-2 ring-red-100"
                    : "border-slate-200"
                }`}
              />
            </div>
            {errors.mobile && (
              <p className="mt-1 text-xs text-red-500">{errors.mobile}</p>
            )}
          </div>

          {/* Role */}
          <div>
            <label
              htmlFor="role_id"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Assigned Role <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                id="role_id"
                value={form.role_id}
                onChange={(e) => handleChange("role_id", e.target.value)}
                disabled={loadingRoles}
                className={`h-11 w-full appearance-none rounded-xl border bg-white px-3 pr-8 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 cursor-pointer ${
                  errors.role_id ? "border-red-400 ring-2 ring-red-100" : "border-slate-200"
                }`}
              >
                <option value="">Select Role...</option>
                {roles.map((r) => (
                  <option key={r.id} value={String(r.id)}>
                    {r.name}
                  </option>
                ))}
              </select>
              <Shield className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
            {errors.role_id && (
              <p className="mt-1 text-xs text-red-500">{errors.role_id}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Login Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="password"
                type="password"
                value={form.password}
                onChange={(e) => handleChange("password", e.target.value)}
                placeholder="At least 6 characters..."
                className={`h-11 w-full rounded-xl border bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 ${
                  errors.password
                    ? "border-red-400 ring-2 ring-red-100"
                    : "border-slate-200"
                }`}
              />
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-red-500">{errors.password}</p>
            )}
          </div>

          {/* Password Confirmation */}
          <div>
            <label
              htmlFor="password_confirmation"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="password_confirmation"
                type="password"
                value={form.password_confirmation}
                onChange={(e) =>
                  handleChange("password_confirmation", e.target.value)
                }
                placeholder="Re-enter password..."
                className={`h-11 w-full rounded-xl border bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 ${
                  errors.password_confirmation
                    ? "border-red-400 ring-2 ring-red-100"
                    : "border-slate-200"
                }`}
              />
            </div>
            {errors.password_confirmation && (
              <p className="mt-1 text-xs text-red-500">
                {errors.password_confirmation}
              </p>
            )}
          </div>

          {/* Profile Picture Upload */}
          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Profile Picture <span className="text-xs text-slate-400 font-normal">(optional)</span>
            </label>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <label className="relative flex flex-col items-center justify-center w-full sm:w-56 h-32 border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-2xl cursor-pointer bg-slate-50/50 hover:bg-blue-50/30 transition p-4 text-center">
                <Upload className="h-6 w-6 text-slate-400 mb-1" />
                <span className="text-xs font-semibold text-slate-600">
                  Select Photo
                </span>
                <span className="text-[10px] text-slate-400">JPG, PNG up to 2MB</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              {imagePreview && (
                <div className="relative h-32 w-32 rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImageFile(null);
                      setImagePreview(null);
                    }}
                    className="absolute right-1.5 top-1.5 rounded-full bg-red-600 p-1 text-white shadow hover:bg-red-700 transition cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/50 px-6 py-4">
          <Link
            to="/users"
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50 shadow-sm cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {submitting ? "Saving..." : "Save User"}
          </button>
        </div>
      </form>
    </div>
  );
}
