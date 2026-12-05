import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Globe, Save, Tag } from "lucide-react";
import Swal from "sweetalert2";

import { getSeoPageTypeLabel, seoService } from "@/services/seoService";
import type { SeoPage } from "@/types/seo";

export default function SeoPageEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [seoRecord, setSeoRecord] = useState<SeoPage | null>(null);
  const [form, setForm] = useState({
    meta_title: "",
    meta_keyword: "",
    meta_description: "",
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!id) return;

    setLoading(true);
    seoService
      .getById(id)
      .then((item) => {
        if (!item) {
          Swal.fire({
            title: "Not Found",
            text: "SEO record could not be found.",
            icon: "error",
            confirmButtonColor: "#2563eb",
          }).then(() => navigate("/seo-pages"));
          return;
        }

        setSeoRecord(item);
        setForm({
          meta_title: item.meta_title || "",
          meta_keyword: item.meta_keyword || "",
          meta_description: item.meta_description || "",
        });
      })
      .catch((error) => {
        console.error("Failed to load SEO record:", error);
        Swal.fire({
          title: "Error",
          text: error?.message || "Failed to load SEO metadata.",
          icon: "error",
          confirmButtonColor: "#2563eb",
        }).then(() => navigate("/seo-pages"));
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleFieldChange = (field: string, value: string) => {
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

    if (!form.meta_title.trim()) {
      newErrors.meta_title = "Meta title is required.";
    }
    if (!form.meta_keyword.trim()) {
      newErrors.meta_keyword = "Meta keyword is required.";
    }
    if (!form.meta_description.trim()) {
      newErrors.meta_description = "Meta description is required.";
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

    if (!id) return;

    setSubmitting(true);
    try {
      await seoService.update(id, {
        meta_title: form.meta_title.trim(),
        meta_keyword: form.meta_keyword.trim(),
        meta_description: form.meta_description.trim(),
      });

      await Swal.fire({
        title: "Updated!",
        text: "SEO metadata has been updated successfully.",
        icon: "success",
        confirmButtonColor: "#2563eb",
      });

      navigate("/seo-pages");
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
        title: "Update Failed",
        text: error?.message || "Unable to update SEO metadata.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const targetName =
    seoRecord?.page_details?.name ||
    seoRecord?.page_details?.title ||
    (seoRecord ? `Page #${seoRecord.page_id}` : "");
  const targetSlug = seoRecord?.page_details?.slug;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-500">
            Home / SEO Pages / Edit SEO Page
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-800">
            Edit SEO Metadata
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Update search engine meta title, keywords, and description.
          </p>
        </div>

        <Link
          to="/seo-pages"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to SEO Pages
        </Link>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-400">
          Loading SEO metadata...
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Edit Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2"
          >
            <div className="border-b border-slate-100 px-6 py-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-semibold text-slate-800">{targetName}</h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {targetSlug ? `Slug: /${targetSlug}` : `Page ID: #${seoRecord?.page_id}`}
                  </p>
                </div>

                {seoRecord && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    <Tag className="h-3 w-3" />
                    {getSeoPageTypeLabel(seoRecord.page_type)}
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-5 p-6">
              {/* Meta Title */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="meta_title"
                    className="text-sm font-medium text-slate-700"
                  >
                    Meta Title <span className="text-red-500">*</span>
                  </label>
                  <span
                    className={`text-xs ${
                      form.meta_title.length > 60
                        ? "text-amber-600"
                        : "text-slate-400"
                    }`}
                  >
                    {form.meta_title.length}/255 chars (60 recommended)
                  </span>
                </div>

                <input
                  id="meta_title"
                  type="text"
                  maxLength={255}
                  value={form.meta_title}
                  onChange={(e) =>
                    handleFieldChange("meta_title", e.target.value)
                  }
                  placeholder="Enter SEO meta title"
                  className={`h-11 w-full rounded-xl border bg-white px-3 text-sm outline-none transition ${
                    errors.meta_title
                      ? "border-red-400 focus:ring-2 focus:ring-red-100"
                      : "border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  }`}
                />
                {errors.meta_title && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.meta_title}
                  </p>
                )}
              </div>

              {/* Meta Keyword */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="meta_keyword"
                    className="text-sm font-medium text-slate-700"
                  >
                    Meta Keywords <span className="text-red-500">*</span>
                  </label>
                  <span className="text-xs text-slate-400">
                    {form.meta_keyword.length}/255
                  </span>
                </div>

                <input
                  id="meta_keyword"
                  type="text"
                  maxLength={255}
                  value={form.meta_keyword}
                  onChange={(e) =>
                    handleFieldChange("meta_keyword", e.target.value)
                  }
                  placeholder="Enter comma-separated keywords"
                  className={`h-11 w-full rounded-xl border bg-white px-3 text-sm outline-none transition ${
                    errors.meta_keyword
                      ? "border-red-400 focus:ring-2 focus:ring-red-100"
                      : "border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  }`}
                />
                {errors.meta_keyword && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.meta_keyword}
                  </p>
                )}
              </div>

              {/* Meta Description */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="meta_description"
                    className="text-sm font-medium text-slate-700"
                  >
                    Meta Description <span className="text-red-500">*</span>
                  </label>
                  <span
                    className={`text-xs ${
                      form.meta_description.length > 160
                        ? "text-amber-600"
                        : "text-slate-400"
                    }`}
                  >
                    {form.meta_description.length}/255 chars (160 recommended)
                  </span>
                </div>

                <textarea
                  id="meta_description"
                  rows={4}
                  maxLength={255}
                  value={form.meta_description}
                  onChange={(e) =>
                    handleFieldChange("meta_description", e.target.value)
                  }
                  placeholder="Enter meta description..."
                  className={`w-full resize-none rounded-xl border bg-white px-3 py-3 text-sm outline-none transition ${
                    errors.meta_description
                      ? "border-red-400 focus:ring-2 focus:ring-red-100"
                      : "border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  }`}
                />
                {errors.meta_description && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.meta_description}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 px-6 py-5 sm:flex-row sm:justify-end">
              <Link
                to="/seo-pages"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-emerald-600 disabled:opacity-60 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                {submitting ? "Updating..." : "Update SEO Metadata"}
              </button>
            </div>
          </form>

          {/* Search Preview */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800">
                <Globe className="h-4 w-4 text-blue-600" />
                <span>Search Preview</span>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <p className="truncate text-xs text-emerald-700">
                  https://blinzone.com/{targetSlug || "page-slug"}
                </p>
                <h3 className="mt-1 line-clamp-2 text-base font-medium text-blue-700">
                  {form.meta_title.trim() || "Meta Title Preview"}
                </h3>
                <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-slate-600">
                  {form.meta_description.trim() ||
                    "Meta description preview for search results."}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
