import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Save,
  ShieldAlert,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import Swal from "sweetalert2";
import { authService } from "@/services/authService";
import type { ApiError } from "@/services/apiClient";

const isApiError = (error: unknown): error is ApiError =>
  typeof error === "object" &&
  error !== null &&
  "message" in error &&
  typeof error.message === "string";

export default function ChangePassword() {
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();

  const [form, setForm] = useState({
    current_password: "",
    new_password: "",
    new_password_confirmation: "",
  });

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validate = () => {
    const errs: Record<string, string> = {};

    if (!form.current_password) {
      errs.current_password = "Current password is required.";
    }

    if (!form.new_password) {
      errs.new_password = "New password is required.";
    } else if (form.new_password.length < 6) {
      errs.new_password = "New password must be at least 6 characters long.";
    }

    if (!form.new_password_confirmation) {
      errs.new_password_confirmation = "Please confirm your new password.";
    } else if (form.new_password !== form.new_password_confirmation) {
      errs.new_password_confirmation = "Password confirmation does not match.";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await authService.updatePassword({
        current_password: form.current_password,
        new_password: form.new_password,
        new_password_confirmation: form.new_password_confirmation,
      });

      await Swal.fire({
        title: "Password Updated!",
        text: "Your password has been changed successfully.",
        icon: "success",
        confirmButtonColor: "#2563eb",
      });

      setForm({
        current_password: "",
        new_password: "",
        new_password_confirmation: "",
      });
    } catch (error: unknown) {
      console.error("Change password error:", error);
      const apiError = isApiError(error) ? error : null;
      const apiErrors = apiError?.errors;
      if (apiErrors) {
        const flat: Record<string, string> = {};
        Object.keys(apiErrors).forEach((k) => {
          flat[k] = Array.isArray(apiErrors[k]) ? apiErrors[k][0] : apiErrors[k];
        });
        setErrors(flat);
      } else {
        Swal.fire({
          title: "Update Failed",
          text:
            apiError?.message ||
            (error instanceof Error ? error.message : "") ||
            "Failed to update password. Please check your inputs.",
          icon: "error",
          confirmButtonColor: "#2563eb",
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Password Strength Indicators
  const hasMinLength = form.new_password.length >= 6;
  const hasNumber = /\d/.test(form.new_password);
  const hasSpecial = /[^A-Za-z0-9]/.test(form.new_password);
  const matches = Boolean(
    form.new_password && form.new_password === form.new_password_confirmation,
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
              Account
            </span>
            <span className="text-slate-300">/</span>
            <span className="text-xs font-medium text-slate-500">
              Security
            </span>
          </div>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Change Password
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Update your account password to ensure your account remains safe and secure.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/settings/profile"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <UserRound className="h-4 w-4" />
            View Profile
          </Link>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Form Card */}
        <div className="lg:col-span-2">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
          >
            <div className="border-b border-slate-100 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-semibold text-slate-800">
                    Update Security Password
                  </h2>
                  <p className="text-xs text-slate-500">
                    Logged in as <span className="font-medium text-slate-700">{currentUser?.email || "Admin"}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5">
              {/* Current Password */}
              <div>
                <label
                  htmlFor="current_password"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Current Password <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="current_password"
                    type={showCurrentPassword ? "text" : "password"}
                    required
                    value={form.current_password}
                    onChange={(e) => handleChange("current_password", e.target.value)}
                    placeholder="Enter current password..."
                    className={`h-11 w-full rounded-xl border bg-white pl-10 pr-10 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 ${
                      errors.current_password
                        ? "border-red-400 ring-2 ring-red-100"
                        : "border-slate-200"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showCurrentPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {errors.current_password && (
                  <p className="mt-1 text-xs text-red-500">{errors.current_password}</p>
                )}
              </div>

              {/* New Password */}
              <div>
                <label
                  htmlFor="new_password"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  New Password <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="new_password"
                    type={showNewPassword ? "text" : "password"}
                    required
                    value={form.new_password}
                    onChange={(e) => handleChange("new_password", e.target.value)}
                    placeholder="At least 6 characters..."
                    className={`h-11 w-full rounded-xl border bg-white pl-10 pr-10 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 ${
                      errors.new_password
                        ? "border-red-400 ring-2 ring-red-100"
                        : "border-slate-200"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showNewPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {errors.new_password && (
                  <p className="mt-1 text-xs text-red-500">{errors.new_password}</p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="new_password_confirmation"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Confirm New Password <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="new_password_confirmation"
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={form.new_password_confirmation}
                    onChange={(e) =>
                      handleChange("new_password_confirmation", e.target.value)
                    }
                    placeholder="Re-enter your new password..."
                    className={`h-11 w-full rounded-xl border bg-white pl-10 pr-10 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 ${
                      errors.new_password_confirmation
                        ? "border-red-400 ring-2 ring-red-100"
                        : "border-slate-200"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {errors.new_password_confirmation && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.new_password_confirmation}
                  </p>
                )}
              </div>
            </div>

            {/* Form Footer */}
            <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/50 px-6 py-4">
              <button
                type="button"
                onClick={() =>
                  setForm({
                    current_password: "",
                    new_password: "",
                    new_password_confirmation: "",
                  })
                }
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
              >
                Reset
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50 shadow-sm cursor-pointer"
              >
                <Save className="h-4 w-4" />
                {submitting ? "Updating..." : "Update Password"}
              </button>
            </div>
          </form>
        </div>

        {/* Right: Security Guidelines Card */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-slate-800 font-semibold mb-4">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              <h3>Password Requirements</h3>
            </div>

            <ul className="space-y-3 text-xs text-slate-600">
              <li className="flex items-center gap-2.5">
                <div
                  className={`flex h-4 w-4 items-center justify-center rounded-full ${
                    hasMinLength ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-400"
                  }`}
                >
                  <CheckCircle2 className="h-3 w-3" />
                </div>
                <span>Minimum 6 characters</span>
              </li>

              <li className="flex items-center gap-2.5">
                <div
                  className={`flex h-4 w-4 items-center justify-center rounded-full ${
                    hasNumber ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-400"
                  }`}
                >
                  <CheckCircle2 className="h-3 w-3" />
                </div>
                <span>At least one number (0-9)</span>
              </li>

              <li className="flex items-center gap-2.5">
                <div
                  className={`flex h-4 w-4 items-center justify-center rounded-full ${
                    hasSpecial ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-400"
                  }`}
                >
                  <CheckCircle2 className="h-3 w-3" />
                </div>
                <span>At least one symbol or special character</span>
              </li>

              <li className="flex items-center gap-2.5">
                <div
                  className={`flex h-4 w-4 items-center justify-center rounded-full ${
                    matches ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-400"
                  }`}
                >
                  <CheckCircle2 className="h-3 w-3" />
                </div>
                <span>New and confirm passwords match</span>
              </li>
            </ul>

            <div className="mt-5 rounded-xl bg-amber-50 p-3.5 border border-amber-200/60">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                <p className="text-[11px] leading-relaxed text-amber-800">
                  After updating your password, keep your credentials confidential. Never share admin login information with anyone.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
