import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Pencil,
  Phone,
  RefreshCw,
  Save,
  Shield,
  ShieldCheck,
  User,
  UserCheck,
} from "lucide-react";

import { authService, type AdminUser } from "@/services/authService";
import type { ApiError } from "@/services/apiClient";

const isApiError = (error: unknown): error is ApiError =>
  typeof error === "object" &&
  error !== null &&
  "message" in error &&
  typeof error.message === "string";

export default function Profile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", mobile: "" });

  const setProfileData = (user: AdminUser) => {
    setProfile(user);
    setForm({ name: user.name || "", mobile: user.mobile || "" });
  };

  const fetchProfile = async (isManual = false) => {
    try {
      const res = await authService.getProfile();
      if (res.status && res.data) {
        setProfileData(res.data);
        // Sync local storage user
        const storage = localStorage.getItem("admin_token")
          ? localStorage
          : sessionStorage;
        storage.setItem("admin_user", JSON.stringify(res.data));
      } else {
        // Fallback to locally stored user
        const local = authService.getCurrentUser();
        if (local) setProfileData(local);
      }
    } catch (error: unknown) {
      console.error("Failed to fetch profile:", error);
      const local = authService.getCurrentUser();
      if (local) setProfileData(local);
      if (isManual) {
        const apiError = isApiError(error) ? error : null;
        Swal.fire({
          title: "Notice",
          text: apiError?.message || "Using cached profile data.",
          icon: "info",
          confirmButtonColor: "#2563eb",
        });
      }
    } finally {
      setLoading(false);
      if (isManual) setRefreshing(false);
    }
  };

  useEffect(() => {
    let active = true;

    authService.getProfile()
      .then((res) => {
        if (!active) return;
        const user = res.status && res.data ? res.data : authService.getCurrentUser();
        if (user) {
          setProfile(user);
          setForm({ name: user.name || "", mobile: user.mobile || "" });
        }
        if (res.status && res.data) {
          const storage = localStorage.getItem("admin_token")
            ? localStorage
            : sessionStorage;
          storage.setItem("admin_user", JSON.stringify(res.data));
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        console.error("Failed to fetch profile:", error);
        const local = authService.getCurrentUser();
        if (local) {
          setProfile(local);
          setForm({ name: local.name || "", mobile: local.mobile || "" });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleProfileSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await authService.updateProfile(form);
      if (!response.status) {
        throw new Error(response.message || "Failed to update profile.");
      }
      const updatedProfile = response.data || (profile && { ...profile, ...form });
      if (!updatedProfile) {
        throw new Error("Updated profile details were not returned.");
      }
      setProfileData(updatedProfile);

      const storage = localStorage.getItem("admin_token")
        ? localStorage
        : sessionStorage;
      storage.setItem("admin_user", JSON.stringify(updatedProfile));
      setEditing(false);

      await Swal.fire({
        title: "Profile Updated!",
        text: response.message || "Your profile has been updated successfully.",
        icon: "success",
        confirmButtonColor: "#2563eb",
      });
    } catch (error: unknown) {
      console.error("Profile update error:", error);
      const apiError = isApiError(error) ? error : null;
      const apiErrors = apiError?.errors;
      if (apiErrors) {
        const messages = Object.values(apiErrors)
          .flat()
          .filter(Boolean)
          .join("\n");
        await Swal.fire({
          title: "Update Failed",
          text: messages || apiError?.message || "Failed to update profile.",
          icon: "error",
          confirmButtonColor: "#2563eb",
        });
      } else {
        await Swal.fire({
          title: "Update Failed",
          text:
            apiError?.message ||
            (error instanceof Error ? error.message : "Failed to update profile."),
          icon: "error",
          confirmButtonColor: "#2563eb",
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "Log out of session?",
      text: "You will need to sign in again to access the admin dashboard.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Log Out",
      cancelButtonText: "Cancel",
      reverseButtons: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
    });

    if (!result.isConfirmed) return;

    await authService.logout();
    navigate("/login");
  };

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return "Not available";
    try {
      return new Date(dateStr).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  const getInitial = (name?: string) => {
    if (!name) return "A";
    return name.charAt(0).toUpperCase();
  };

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  const user = profile || authService.getCurrentUser() || {
    id: 1,
    name: "Administrator",
    email: "admin@blinzone.com",
    mobile: null,
    status: 1,
    role_id: 1,
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-slate-500">
            <Link to="/dashboard" className="hover:text-slate-700">
              Dashboard
            </Link>
            <ChevronRight className="h-4 w-4" />
            <Link to="/settings" className="hover:text-slate-700">
              Settings
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="font-medium text-slate-700">My Profile</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            Account Profile
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your personal profile, account credentials, and active administrative session.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setRefreshing(true);
              void fetchProfile(true);
            }}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin text-blue-600" : ""}`} />
            {refreshing ? "Syncing..." : "Sync Profile"}
          </button>
          <button
            type="button"
            onClick={() => {
              if (!editing) {
                setForm({ name: user.name || "", mobile: user.mobile || "" });
              }
              setEditing(!editing);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 cursor-pointer"
          >
            <Pencil className="h-4 w-4" />
            {editing ? "Cancel Edit" : "Edit Profile"}
          </button>
        </div>
      </div>

      {/* Hero Profile Banner */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        {/* Decorative Top Banner */}
        <div className="h-32 bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 relative">
          <div className="absolute inset-0 bg-white/10 backdrop-blur-[2px]" />
        </div>

        {/* User Info Bar */}
        <div className="relative px-6 pb-6 pt-0 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-14 mb-4">
            <div className="flex items-end gap-4">
              <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-500 text-3xl font-extrabold text-white shadow-lg ring-4 ring-white">
                {getInitial(user.name)}
                <span className="absolute bottom-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 ring-2 ring-white">
                  <span className="h-2 w-2 rounded-full bg-white" />
                </span>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-bold text-slate-800">
                    {user.name}
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-100">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Active Account
                  </span>
                </div>
                <p className="text-sm text-slate-500">{user.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 border border-blue-100">
                <ShieldCheck className="h-4 w-4" />
                Super Administrator
              </span>
              <span className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 font-mono text-xs font-medium text-slate-600">
                ID #{user.id}
              </span>
            </div>
          </div>
        </div>
      </div>

      {editing && (
        <form
          onSubmit={handleProfileSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="mb-4 text-lg font-semibold text-slate-800">
            Update Profile
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">
              Name
              <input
                type="text"
                required
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({ ...current, name: event.target.value }))
                }
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Mobile
              <input
                type="tel"
                required
                value={form.mobile}
                onChange={(event) =>
                  setForm((current) => ({ ...current, mobile: event.target.value }))
                }
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </label>
          </div>
          <div className="mt-5 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      )}

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Personal Information (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Identity & Personal Info */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-slate-800">
                  Personal & Contact Details
                </h3>
              </div>
              <span className="text-xs text-slate-400">Authenticated via API</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Full Name */}
              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  Full Name
                </div>
                <div className="text-sm font-semibold text-slate-800">
                  {user.name}
                </div>
              </div>

              {/* Email */}
              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  Email Address
                </div>
                <div className="text-sm font-semibold text-slate-800 flex items-center justify-between">
                  <span>{user.email}</span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" title="Email verified" />
                </div>
              </div>

              {/* Mobile */}
              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  Contact Number
                </div>
                <div className="text-sm font-semibold text-slate-800">
                  {user.mobile || (
                    <span className="text-slate-400 font-normal italic">
                      Not registered
                    </span>
                  )}
                </div>
              </div>

              {/* Administrative Role */}
              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  <Shield className="h-3.5 w-3.5 text-slate-400" />
                  Account Role
                </div>
                <div className="text-sm font-semibold text-slate-800">
                  {user.role_id === 1 ? "Super Administrator" : `Role ID ${user.role_id || 1}`}
                </div>
              </div>
            </div>
          </div>

          {/* Account Activity & Timestamps */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-5">
              <Clock className="h-5 w-5 text-blue-600" />
              <h3 className="font-semibold text-slate-800">
                Account Timestamps & Records
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400">Created At</div>
                  <div className="text-xs font-semibold text-slate-700">
                    {formatDate(user.created_at)}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400">Last Profile Updated</div>
                  <div className="text-xs font-semibold text-slate-700">
                    {formatDate(user.updated_at)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Security & Active Session (1 Col) */}
        <div className="space-y-6">
          {/* Security Overview Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-5">
              <Lock className="h-5 w-5 text-emerald-600" />
              <h3 className="font-semibold text-slate-800">
                Security & Auth
              </h3>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <KeyRound className="h-5 w-5 text-slate-400 mt-0.5" />
                <div>
                  <div className="text-xs font-semibold text-slate-700">
                    Password Protected
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Hashed securely using Laravel Bcrypt encryption.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-emerald-500 mt-0.5" />
                <div>
                  <div className="text-xs font-semibold text-slate-700">
                    Sanctum API Bearer Token
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Requests authenticated with private stateful access token.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <UserCheck className="h-5 w-5 text-blue-500 mt-0.5" />
                <div>
                  <div className="text-xs font-semibold text-slate-700">
                    Admin Privilege Level
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Full CRUD access across categories, vendors, services, and sliders.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Session Actions Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-2">
              Session Management
            </h3>
            <p className="text-xs text-slate-500 mb-5">
              Your active session is stored locally. Sign out if accessing from a public or shared computer.
            </p>

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50/50 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 hover:text-red-700 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              Sign Out of Session
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
