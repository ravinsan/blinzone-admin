import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, FileText, Image as ImageIcon, Save, Upload } from "lucide-react";
import Swal from "sweetalert2";

import RichTextEditor from "@/components/ui/rich-text-editor";
import { pageService } from "@/services/pageService";
import type { PageFormValues } from "@/types/page";

type PageFormProps = {
  initialValues: PageFormValues;
  existingImage?: string | null;
  pageId?: number | string;
};

const emptyValues: PageFormValues = {
  title: "",
  slug: "",
  description: "",
  short_description: "",
  long_description: "",
};

export default function PageForm({
  initialValues = emptyValues,
  existingImage,
  pageId,
}: PageFormProps) {
  const navigate = useNavigate();
  const [values, setValues] = useState(initialValues);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const isEditing = pageId !== undefined;

  const handleTitleChange = (title: string) => {
    const slug = title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    setValues((current) => ({ ...current, title, slug }));
    setErrors((current) => ({ ...current, title: "", slug: "" }));
  };

  const handleImageChange = (file: File | null) => {
    if (!file) {
      setImageFile(null);
      setImagePreview(null);
      return;
    }
    if (!file.type.startsWith("image/")) {
      Swal.fire({
        title: "Invalid file type",
        text: "Please select an image file.",
        icon: "warning",
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    setImageFile(file);
    setErrors((current) => ({ ...current, image: "" }));
    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === "string") {
        setImagePreview(event.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!values.title.trim()) nextErrors.title = "Title is required.";
    if (!values.slug.trim()) nextErrors.slug = "Slug is required.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const payload = new FormData();
    payload.append("title", values.title.trim());
    payload.append("slug", values.slug.trim());
    payload.append("description", values.description);
    payload.append("short_description", values.short_description);
    payload.append("long_description", values.long_description);
    if (imageFile) payload.append("image", imageFile);

    setSubmitting(true);
    try {
      if (isEditing) {
        await pageService.update(pageId, payload);
      } else {
        await pageService.create(payload);
      }

      await Swal.fire({
        title: "Success",
        text: isEditing ? "Page updated successfully." : "Page created successfully.",
        icon: "success",
        confirmButtonColor: "#2563eb",
      });
      navigate("/pages");
    } catch (error: unknown) {
      console.error("Failed to save page:", error);
      const errorRecord = typeof error === "object" && error !== null ? error : {};
      const message = "message" in errorRecord && typeof errorRecord.message === "string"
        ? errorRecord.message
        : undefined;
      const apiErrors = "errors" in errorRecord && typeof errorRecord.errors === "object" && errorRecord.errors !== null
        ? errorRecord.errors as Record<string, unknown>
        : null;
      if (apiErrors) {
        const fieldErrors: Record<string, string> = {};
        Object.entries(apiErrors).forEach(([field, messages]) => {
          if (Array.isArray(messages) && typeof messages[0] === "string") {
            fieldErrors[field] = messages[0];
          } else if (typeof messages === "string") {
            fieldErrors[field] = messages;
          }
        });
        setErrors(fieldErrors);
      }
      await Swal.fire({
        title: "Error",
        text: message || "Failed to save page.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const imageSource = imagePreview || existingImage;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-slate-500">
            <Link to="/pages" className="hover:text-slate-700">Manage CMS</Link>
            <span>/</span>
            <span className="font-medium text-slate-700">{isEditing ? "Edit Page" : "Add Page"}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-800">{isEditing ? "Edit Page" : "Add New Page"}</h1>
          <p className="mt-1 text-sm text-slate-500">Manage page content and its image.</p>
        </div>
        <Link
          to="/pages"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Pages
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-2 border-b border-slate-100 pb-3">
            <FileText className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-800">Page Information</h2>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {([
              ["title", "Title"],
              ["slug", "Slug"],
            ] as const).map(([field, label]) => (
              <div key={field}>
                <label htmlFor={field} className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {label} <span className="text-red-500">*</span>
                </label>
                <input
                  id={field}
                  type="text"
                  value={values[field]}
                  onChange={(event) => {
                    if (field === "title") {
                      handleTitleChange(event.target.value);
                    } else {
                      setValues((current) => ({ ...current, slug: event.target.value }));
                      setErrors((current) => ({ ...current, slug: "" }));
                    }
                  }}
                  placeholder={field === "title" ? "Enter page title" : "page-url-slug"}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/20 ${
                    errors[field] ? "border-red-400" : "border-slate-200 focus:border-blue-500"
                  }`}
                />
                {errors[field] && <p className="mt-1 text-xs text-red-500">{errors[field]}</p>}
              </div>
            ))}

            {([
              ["description", "Description"],
              ["short_description", "Short Description"],
              ["long_description", "Long Description"],
            ] as const).map(([field, label]) => (
              <div key={field} className={field === "long_description" ? "md:col-span-2" : ""}>
                <label htmlFor={field} className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</label>
                <RichTextEditor
                  id={field}
                  placeholder={`Enter ${label.toLowerCase()}...`}
                  value={values[field]}
                  onChange={(value) => setValues((current) => ({ ...current, [field]: value }))}
                />
                {errors[field] && <p className="mt-1 text-xs text-red-500">{errors[field]}</p>}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-2 border-b border-slate-100 pb-3">
            <ImageIcon className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-800">Page Image</h2>
          </div>
          {imageSource && (
            <img src={imageSource} alt="Page preview" className="mb-4 h-40 w-64 rounded-xl border border-slate-200 object-cover" />
          )}
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <Upload className="h-4 w-4" />
            {imageFile ? imageFile.name : imageSource ? "Replace page image" : "Choose page image"}
            <input type="file" accept="image/*" className="sr-only" onChange={(event) => handleImageChange(event.target.files?.[0] || null)} />
          </label>
          {errors.image && <p className="mt-1 text-xs text-red-500">{errors.image}</p>}
        </div>

        <div className="flex justify-end gap-3">
          <Link to="/pages" className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</Link>
          <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
            <Save className="h-4 w-4" />
            {submitting ? "Saving..." : isEditing ? "Update Page" : "Save Page"}
          </button>
        </div>
      </form>
    </div>
  );
}
