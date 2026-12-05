import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Briefcase,
  Image as ImageIcon,
  IndianRupee,
  Save,
  Tag,
  Upload,
  Users,
  X,
} from "lucide-react";
import Swal from "sweetalert2";

import { serviceService } from "@/services/serviceService";
import {
  categoryService,
  type CategoryItem,
} from "@/services/categoryService";
import { vendorService, type VendorItem } from "@/services/vendorService";
import { unitService, type UnitItem } from "@/services/unitService";
import AsyncSelect from "@/components/ui/async-select";
import SlugInput from "@/components/ui/slug-input";

export default function ServiceEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [form, setForm] = useState({
    vendor_id: "",
    category_id: "",
    subcategory_id: "",
    unit_id: "",
    name: "",
    slug: "",
    price: "",
    max_price: "",
    short_description: "",
    description: "",
    service_area: "",
    pincode: "",
    status: "Active",
    is_verified: false,
  });

  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [units, setUnits] = useState<UnitItem[]>([]);
  const [selectedVendor, setSelectedVendor] = useState<VendorItem | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryItem | null>(
    null,
  );
  const [selectedSubCategory, setSelectedSubCategory] =
    useState<CategoryItem | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 1. Load units on mount
  useEffect(() => {
    unitService
      .getAll()
      .then((data) => setUnits(data))
      .catch((err) => console.error("Failed to load units:", err));
  }, []);

  // 2. Load existing service data
  useEffect(() => {
    if (!id) return;

    setLoading(true);
    serviceService
      .getById(id)
      .then(async (service) => {
        if (!service) {
          Swal.fire({
            title: "Not Found",
            text: "Service details could not be found.",
            icon: "error",
            confirmButtonColor: "#2563eb",
          }).then(() => navigate("/services"));
          return;
        }

        setForm({
          vendor_id: String(service.vendor_id || ""),
          category_id: String(service.category_id || ""),
          subcategory_id: service.subcategory_id
            ? String(service.subcategory_id)
            : "",
          unit_id: service.unit_id ? String(service.unit_id) : "",
          name: service.name || "",
          slug: service.slug || "",
          price:
            service.price !== null && service.price !== undefined
              ? String(service.price)
              : "",
          max_price:
            service.max_price !== null && service.max_price !== undefined
              ? String(service.max_price)
              : "",
          short_description: service.short_description || "",
          description: service.description || "",
          service_area: service.service_area || "",
          pincode: service.pincode || "",
          status: service.status || "Active",
          is_verified: Boolean(service.is_verified),
        });

        if (service.image) {
          setExistingImageUrl(service.image);
        }

        if (service.vendor) {
          setSelectedVendor({
            id: service.vendor.id,
            business_name:
              service.vendor.business_name || service.vendor.name || "",
            owner_name: service.vendor.owner_name || "",
            phone: (service.vendor as any).phone || "",
            email: (service.vendor as any).email || "",
            status: "Active",
            createdAt: "-",
          } as VendorItem);
        }

        if (service.category) {
          setSelectedCategory({
            id: service.category.id,
            name: service.category.name,
            slug: service.category.slug || "",
            parent: "Main Category",
            description: "",
            status: "Active",
            createdAt: "-",
          });
        }

        if (service.subcategory) {
          setSelectedSubCategory({
            id: service.subcategory.id,
            name: service.subcategory.name,
            slug: service.subcategory.slug || "",
            parent: "",
            parent_id: service.category_id,
            description: "",
            status: "Active",
            createdAt: "-",
          });
        }

        const [parentCategories, subcategories] = await Promise.all([
          categoryService.getParentCategories(),
          service.category_id
            ? categoryService.getSubCategories(service.category_id)
            : Promise.resolve([]),
        ]);
        const matchedCategory = parentCategories.find(
          (category) => Number(category.id) === Number(service.category_id)
        );
        if (matchedCategory) {
          setSelectedCategory({
            id: matchedCategory.id,
            name: matchedCategory.name,
            slug: "",
            parent: "Main Category",
            parent_id: 0,
            description: "",
            status: "Active",
            createdAt: "-",
          });
        }

        const matchedSubcategory = subcategories.find(
          (subcategory) => Number(subcategory.id) === Number(service.subcategory_id)
        );
        if (matchedSubcategory) {
          setSelectedSubCategory(matchedSubcategory);
        }
      })
      .catch((err) => {
        console.error("Failed to load service details:", err);
        Swal.fire({
          title: "Error",
          text: "Failed to load service details.",
          icon: "error",
          confirmButtonColor: "#2563eb",
        });
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const loadVendorOptions = useCallback(
    (query: string, pageNum: number) =>
      vendorService.getOptions(query, pageNum),
    [],
  );

  const loadCategoryOptions = useCallback(
    (query: string, pageNum: number) =>
      categoryService.getOptions(query, pageNum),
    [],
  );

  const loadSubCategoryOptions = useCallback(
    (query: string, pageNum: number) =>
      categoryService.getSubCategoryOptions(form.category_id, query, pageNum),
    [form.category_id],
  );

  const handleChange = (field: string, value: any) => {
    setForm((current) => {
      const updated = {
        ...current,
        [field]: value,
      };
      // Reset subcategory if category changes
      if (field === "category_id" && current.category_id !== value) {
        updated.subcategory_id = "";
        setSelectedSubCategory(null);
      }
      return updated;
    });

    setErrors((current) => ({
      ...current,
      [field]: "",
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        Swal.fire({
          title: "File Too Large",
          text: "Image size must not exceed 2MB.",
          icon: "warning",
          confirmButtonColor: "#2563eb",
        });
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setErrors((current) => ({ ...current, image: "" }));
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
      setImagePreview(null);
    }
    setExistingImageUrl(null);
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!form.vendor_id) {
      newErrors.vendor_id = "Please select a vendor.";
    }

    if (!form.category_id) {
      newErrors.category_id = "Please select a category.";
    }

    if (!form.name.trim()) {
      newErrors.name = "Service name is required.";
    }

    if (!form.short_description.trim()) {
      newErrors.short_description = "Short description is required.";
    }

    if (!form.description.trim()) {
      newErrors.description = "Full description is required.";
    }

    if (!form.service_area.trim()) {
      newErrors.service_area = "Service area is required.";
    }

    if (!form.pincode.trim()) {
      newErrors.pincode = "Service pincode is required.";
    }

    if (!form.is_verified) {
      newErrors.is_verified = "Verification is required.";
    }

    if (!imageFile && !existingImageUrl) {
      newErrors.image = "Service image is required.";
    }

    if (form.price && isNaN(Number(form.price))) {
      newErrors.price = "Price must be a valid number.";
    }

    if (form.max_price && isNaN(Number(form.max_price))) {
      newErrors.max_price = "Max price must be a valid number.";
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
      const payload = new FormData();
      payload.append("vendor_id", String(form.vendor_id));
      payload.append("category_id", String(form.category_id));
      if (form.subcategory_id)
        payload.append("subcategory_id", String(form.subcategory_id));
      if (form.unit_id) payload.append("unit_id", String(form.unit_id));
      payload.append("name", form.name.trim());
      if (form.slug.trim()) payload.append("slug", form.slug.trim());
      if (form.price) payload.append("price", String(form.price));
      if (form.max_price) payload.append("max_price", String(form.max_price));
      if (form.short_description.trim())
        payload.append("short_description", form.short_description.trim());
      if (form.description.trim())
        payload.append("description", form.description.trim());
      if (form.service_area.trim())
        payload.append("service_area", form.service_area.trim());
      if (form.pincode.trim()) payload.append("pincode", form.pincode.trim());
      payload.append("status", form.status === "Active" ? "1" : "0");
      payload.append("is_verified", form.is_verified ? "1" : "0");

      if (imageFile) {
        payload.append("image", imageFile);
      }

      await serviceService.update(id, payload);

      Swal.fire({
        title: "Updated!",
        text: "Service details have been updated successfully.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#2563eb",
      }).then(() => {
        navigate("/services");
      });
    } catch (error: any) {
      console.error(error);

      if (error?.errors) {
        const fieldErrors: Record<string, string> = {};
        Object.keys(error.errors).forEach((key) => {
          fieldErrors[key] = error.errors[key][0];
        });
        setErrors(fieldErrors);
      }

      Swal.fire({
        title: "Error",
        text: error?.message || "Failed to update service. Please try again.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-slate-500">
            <Link to="/services" className="transition hover:text-slate-800">
              Services
            </Link>
            <span>/</span>
            <span className="font-medium text-slate-700">Edit Service</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            Edit Service #{id}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Update service details, pricing, and status.
          </p>
        </div>

        <div>
          <Link
            to="/services"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Services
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
          <h2 className="font-semibold text-slate-800">Service Details</h2>

          <p className="mt-1 text-sm text-slate-500">
            Modify details below and save your changes.
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-slate-400">
            Loading service details...
          </div>
        ) : (
          <div className="grid gap-6 p-6 md:grid-cols-2">
            {/* Vendor Selection */}
            <div>
              <label
                htmlFor="vendor_id"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Vendor <span className="text-red-500">*</span>
              </label>

              <AsyncSelect
                value={form.vendor_id}
                onChange={(val, opt) => {
                  handleChange("vendor_id", val);
                  if (opt?.data) setSelectedVendor(opt.data);
                }}
                loadOptions={loadVendorOptions}
                placeholder="Search or select vendor..."
                searchPlaceholder="Type vendor name..."
                prefixIcon={<Users className="h-4 w-4" />}
                initialSelectedOption={
                  selectedVendor
                    ? {
                        value: String(selectedVendor.id),
                        label:
                          selectedVendor.business_name ||
                          selectedVendor.owner_name ||
                          `Vendor #${selectedVendor.id}`,
                        subLabel: selectedVendor.owner_name
                          ? `Owner: ${selectedVendor.owner_name}`
                          : undefined,
                        data: selectedVendor,
                      }
                    : null
                }
              />

              {errors.vendor_id && (
                <p className="mt-1 text-xs text-red-500">{errors.vendor_id}</p>
              )}
            </div>

            {/* Category Selection */}
            <div>
              <label
                htmlFor="category_id"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Category <span className="text-red-500">*</span>
              </label>

              <AsyncSelect
                value={form.category_id}
                onChange={(val, opt) => {
                  handleChange("category_id", val);
                  setSelectedCategory(opt?.data || null);
                }}
                loadOptions={loadCategoryOptions}
                placeholder="Search or select category..."
                searchPlaceholder="Type category name..."
                prefixIcon={<Tag className="h-4 w-4" />}
                initialSelectedOption={
                  selectedCategory
                    ? {
                        value: String(selectedCategory.id),
                        label: selectedCategory.name,
                        subLabel:
                          selectedCategory.parent &&
                          selectedCategory.parent !== "Main Category"
                            ? `Parent: ${selectedCategory.parent}`
                            : undefined,
                        data: selectedCategory,
                      }
                    : null
                }
              />

              {errors.category_id && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.category_id}
                </p>
              )}
            </div>

            {/* Subcategory Selection */}
            <div>
              <label
                htmlFor="subcategory_id"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Sub Category{" "}
                <span className="text-xs text-slate-400 font-normal">
                  (optional)
                </span>
              </label>

              <AsyncSelect
                key={`subcategory-for-${form.category_id || "none"}`}
                value={form.subcategory_id}
                onChange={(val, opt) => {
                  handleChange("subcategory_id", val);
                  setSelectedSubCategory(opt?.data || null);
                }}
                loadOptions={loadSubCategoryOptions}
                disabled={!form.category_id}
                isClearable={true}
                placeholder={
                  !form.category_id
                    ? "Select category first..."
                    : "Search or select subcategory..."
                }
                searchPlaceholder="Type subcategory name..."
                prefixIcon={<Tag className="h-4 w-4" />}
                initialSelectedOption={
                  selectedSubCategory
                    ? {
                        value: String(selectedSubCategory.id),
                        label: selectedSubCategory.name,
                        data: selectedSubCategory,
                      }
                    : null
                }
              />

              {errors.subcategory_id && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.subcategory_id}
                </p>
              )}
            </div>

            {/* Service Name */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Service Name <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <Briefcase className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="name"
                  type="text"
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="e.g. Full Home Cleaning, AC Repair"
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

            {/* Slug */}
            <SlugInput
              id="slug"
              label="Slug"
              hint="(optional, auto-generated)"
              sourceValue={form.name}
              value={form.slug}
              onChange={(value) => handleChange("slug", value)}
              placeholder="e.g. ac-repair-service"
              autoGenerate={false}
            />

            {/* Pricing & Unit */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:col-span-2">
              <div>
                <label
                  htmlFor="price"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Price (₹)
                </label>

                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="price"
                    type="text"
                    value={form.price}
                    onChange={(e) => handleChange("price", e.target.value)}
                    placeholder="e.g. 299"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {errors.price && (
                  <p className="mt-1 text-xs text-red-500">{errors.price}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="max_price"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Max Price (₹)
                </label>

                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="max_price"
                    type="text"
                    value={form.max_price}
                    onChange={(e) => handleChange("max_price", e.target.value)}
                    placeholder="e.g. 499"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="unit_id"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Unit
                </label>

                <select
                  id="unit_id"
                  value={form.unit_id}
                  onChange={(e) => handleChange("unit_id", e.target.value)}
                  className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 cursor-pointer"
                >
                  <option value="">None / Fixed</option>
                  {units.map((u) => (
                    <option key={u.id} value={String(u.id)}>
                      {u.name} {u.short_name ? `(${u.short_name})` : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Short Description */}
            <div className="md:col-span-2">
              <label
                htmlFor="short_description"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Short Description <span className="text-red-500">*</span>
              </label>

              <input
                id="short_description"
                type="text"
                required
                value={form.short_description}
                onChange={(e) =>
                  handleChange("short_description", e.target.value)
                }
                placeholder="A brief summary for listings and cards..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
              {errors.short_description && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.short_description}
                </p>
              )}
            </div>

            {/* Full Description */}
            <div className="md:col-span-2">
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Full Description <span className="text-red-500">*</span>
              </label>

              <textarea
                id="description"
                rows={4}
                required
                value={form.description}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder="Detailed description of what is included, terms, and requirements..."
                className="w-full rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-red-500">{errors.description}</p>
              )}
            </div>

            {/* Image Upload */}
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Service Image <span className="text-red-500">*</span>{" "}
                <span className="text-xs text-slate-400 font-normal">
                  (JPG, PNG, WebP up to 2MB)
                </span>
              </label>

              <div className="flex flex-col sm:flex-row items-start gap-4">
                {imagePreview || existingImageUrl ? (
                  <div className="relative h-28 w-28 rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex-shrink-0 group">
                    <img
                      src={imagePreview || existingImageUrl || ""}
                      alt="Preview"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="absolute right-1.5 top-1.5 rounded-full bg-red-600 p-1 text-white shadow-md hover:bg-red-700 cursor-pointer"
                      title="Remove image"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <div className="flex h-28 w-28 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 text-slate-400 flex-shrink-0">
                    <ImageIcon className="h-8 w-8" />
                  </div>
                )}

                <div className="flex-1 w-full">
                  <label className="flex h-28 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white p-4 text-center transition hover:border-blue-400 hover:bg-blue-50/50">
                    <Upload className="h-6 w-6 text-slate-400" />
                    <span className="mt-2 text-xs font-semibold text-blue-600">
                      {existingImageUrl
                        ? "Click to change image"
                        : "Click to upload"}
                    </span>
                    <span className="mt-0.5 text-[11px] text-slate-400">
                      SVG, PNG, JPG, or WEBP (max. 2MB)
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              {errors.image && (
                <p className="mt-1 text-xs text-red-500">{errors.image}</p>
              )}
            </div>

            {/* Area & Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:col-span-2">
              <div>
                <label
                  htmlFor="service_area"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Service Area <span className="text-red-500">*</span>
                </label>

                <input
                  id="service_area"
                  type="text"
                  required
                  value={form.service_area}
                  onChange={(e) => handleChange("service_area", e.target.value)}
                  placeholder="e.g. South Delhi, Western Suburbs"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
                {errors.service_area && (
                  <p className="mt-1 text-xs text-red-500">{errors.service_area}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="pincode"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Service Pincode <span className="text-red-500">*</span>
                </label>

                <input
                  id="pincode"
                  type="text"
                  required
                  value={form.pincode}
                  onChange={(e) => handleChange("pincode", e.target.value)}
                  placeholder="e.g. 380001, 110001"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
                {errors.pincode && (
                  <p className="mt-1 text-xs text-red-500">{errors.pincode}</p>
                )}
              </div>
            </div>

            {/* Status & Verified */}
            <div className="flex flex-wrap items-center gap-8 md:col-span-2 pt-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Status
                </label>

                <div className="flex h-11 items-center gap-6">
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value="Active"
                      checked={form.status === "Active"}
                      onChange={() => handleChange("status", "Active")}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                    />
                    Active
                  </label>

                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value="Inactive"
                      checked={form.status === "Inactive"}
                      onChange={() => handleChange("status", "Inactive")}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                    />
                    Inactive
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Verification <span className="text-red-500">*</span>
                </label>

                <div className="flex h-11 items-center">
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={form.is_verified}
                      onChange={(e) =>
                        handleChange("is_verified", e.target.checked)
                      }
                      className="h-4 w-4 rounded text-blue-600 focus:ring-blue-500"
                    />
                    Verified Service
                  </label>
                </div>
                {errors.is_verified && (
                  <p className="mt-1 text-xs text-red-500">{errors.is_verified}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4">
          <Link
            to="/services"
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={submitting || loading}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-emerald-600 disabled:opacity-60 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {submitting ? "Updating..." : "Update Service"}
          </button>
        </div>
      </form>
    </div>
  );
}
