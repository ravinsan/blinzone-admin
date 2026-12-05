import { useCallback, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Briefcase,
  FileText,
  Globe,
  Hash,
  Save,
  Tag,
} from "lucide-react";
import Swal from "sweetalert2";

import { seoService } from "@/services/seoService";
import { subCategoryService } from "@/services/subCategoryService";
import { serviceService } from "@/services/serviceService";
import AsyncSelect from "@/components/ui/async-select";
import type { SeoPageType } from "@/types/seo";

export default function SeoPageCreate() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    page_type: 1 as SeoPageType,
    page_id: "",
    meta_title: "",
    meta_keyword: "",
    meta_description: "",
  });

  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const loadSubCategoryOptions = useCallback(async (search: string, page: number) => {
    const res = await subCategoryService.getAll({
      search,
      status: "Active",
      page,
    });

    return {
      options: (res.data || []).map((item) => ({
        value: String(item.id),
        label: item.name,
        subLabel: item.parent?.name ? `Category: ${item.parent.name}` : `/${item.slug}`,
        data: item,
      })),
      hasMore: (res.current_page || 1) < (res.last_page || 1),
    };
  }, []);

  const loadServiceOptions = useCallback(async (search: string, page: number) => {
    const res = await serviceService.getAll({
      search,
      status: "Active",
      page,
    });

    return {
      options: (res.data || []).map((item) => ({
        value: String(item.id),
        label: item.name,
        subLabel: item.slug ? `/${item.slug}` : undefined,
        data: item,
      })),
      hasMore: (res.current_page || 1) < (res.last_page || 1),
    };
  }, []);

  const handleFieldChange = (field: string, value: string | number) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
    setErrors((current) => ({
      ...current,
      [field]: "",
    }));
  };

  const handleTypeChange = (nextType: SeoPageType) => {
    setForm((current) => ({
      ...current,
      page_type: nextType,
      page_id: "",
    }));
    setSelectedSlug("");
    setErrors((current) => ({
      ...current,
      page_type: "",
      page_id: "",
    }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!form.page_id.trim()) {
      newErrors.page_id = "Please select or enter a valid target page.";
    }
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

    setSubmitting(true);
    try {
      await seoService.create({
        page_id: Number(form.page_id),
        page_type: form.page_type,
        meta_title: form.meta_title.trim(),
        meta_keyword: form.meta_keyword.trim(),
        meta_description: form.meta_description.trim(),
      });

      await Swal.fire({
        title: "Success!",
        text: "SEO metadata created successfully.",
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
        title: error?.status === 409 ? "Already Exists" : "Error",
        text:
          error?.message ||
          "Failed to create SEO entry. Please check your inputs.",
        icon: error?.status === 409 ? "warning" : "error",
        confirmButtonColor: "#2563eb",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-500">
            Home / SEO Pages / Add SEO Page
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-800">
            Add SEO Metadata
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Configure search engine metadata for an active subcategory, service, or content page.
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

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2"
        >
          <div className="border-b border-slate-100 px-6 py-5">
            <h2 className="font-semibold text-slate-800">SEO Information</h2>
            <p className="mt-1 text-sm text-slate-500">
              Select target type and page, then fill in SEO metadata fields.
            </p>
          </div>

          <div className="space-y-5 p-6">
            {/* Page Type Selector */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Page Type <span className="text-red-500">*</span>
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { value: 1 as SeoPageType, label: "Sub Category", icon: Tag },
                  { value: 2 as SeoPageType, label: "Service", icon: Briefcase },
                  { value: 0 as SeoPageType, label: "Content Page", icon: FileText },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = form.page_type === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleTypeChange(opt.value)}
                      className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold transition cursor-pointer ${
                        active
                          ? "border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-100"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Target Page Selector */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                {form.page_type === 1
                  ? "Select Sub Category"
                  : form.page_type === 2
                  ? "Select Service"
                  : "Content Page ID"}{" "}
                <span className="text-red-500">*</span>
              </label>

              {form.page_type === 1 && (
                <AsyncSelect
                  key="seo-subcat-select"
                  value={form.page_id}
                  onChange={(val, opt) => {
                    handleFieldChange("page_id", val);
                    setSelectedSlug(opt?.data?.slug || "");
                  }}
                  loadOptions={loadSubCategoryOptions}
                  placeholder="Search active subcategory..."
                  searchPlaceholder="Type subcategory name or slug..."
                  prefixIcon={<Tag className="h-4 w-4" />}
                />
              )}

              {form.page_type === 2 && (
                <AsyncSelect
                  key="seo-service-select"
                  value={form.page_id}
                  onChange={(val, opt) => {
                    handleFieldChange("page_id", val);
                    setSelectedSlug(opt?.data?.slug || "");
                  }}
                  loadOptions={loadServiceOptions}
                  placeholder="Search active service..."
                  searchPlaceholder="Type service name or slug..."
                  prefixIcon={<Briefcase className="h-4 w-4" />}
                />
              )}

              {form.page_type === 0 && (
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="number"
                    min={1}
                    value={form.page_id}
                    onChange={(e) => handleFieldChange("page_id", e.target.value)}
                    placeholder="Enter active Content Page ID (e.g. 1)"
                    className={`h-11 w-full rounded-xl border bg-white pl-10 pr-3 text-sm outline-none transition ${
                      errors.page_id
                        ? "border-red-400 focus:ring-2 focus:ring-red-100"
                        : "border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    }`}
                  />
                </div>
              )}

              {errors.page_id && (
                <p className="mt-1 text-xs text-red-500">{errors.page_id}</p>
              )}
            </div>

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
                onChange={(e) => handleFieldChange("meta_title", e.target.value)}
                placeholder="e.g. PEB Shed Construction Services | Blinzone"
                className={`h-11 w-full rounded-xl border bg-white px-3 text-sm outline-none transition ${
                  errors.meta_title
                    ? "border-red-400 focus:ring-2 focus:ring-red-100"
                    : "border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                }`}
              />
              {errors.meta_title && (
                <p className="mt-1 text-xs text-red-500">{errors.meta_title}</p>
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
                placeholder="e.g. peb shed construction, industrial shed, factory roofing"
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
                placeholder="Write a clear search snippet describing this industrial service or category..."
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
              {submitting ? "Saving..." : "Save SEO Metadata"}
            </button>
          </div>
        </form>

        {/* Live Google Search Snippet Preview */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800">
              <Globe className="h-4 w-4 text-blue-600" />
              <span>Search Preview</span>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <p className="truncate text-xs text-emerald-700">
                https://blinzone.com/{selectedSlug || "page-slug"}
              </p>
              <h3 className="mt-1 line-clamp-2 text-base font-medium text-blue-700">
                {form.meta_title.trim() ||
                  "Meta Title Preview — Industrial Marketplace"}
              </h3>
              <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-slate-600">
                {form.meta_description.trim() ||
                  "Your meta description appears here in search engine results to help industrial buyers understand what you offer."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
