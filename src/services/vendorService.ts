import { api } from "./apiClient";
import type { ApiResponse, PaginatedData } from "@/types/api";
import type { Vendor, VendorFilterParams } from "@/types/vendor";

export type { Vendor, VendorFilterParams };
export type VendorItem = Vendor;

const resolveImageUrl = (path?: string | null): string | null => {
  if (!path || typeof path !== "string") return null;
  const trimmed = path.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  const baseUrl = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000")
    .replace(/\/api(\/admin)?\/?$/, "")
    .replace(/\/+$/, "");
  const clean = trimmed.replace(/^\/+/, "").replace(/^storage\//, "");
  return `${baseUrl}/storage/${clean}`;
};

export const formatVendor = (item: any): Vendor => {
  const isAct =
    item.status === 1 ||
    item.status === "1" ||
    item.status === "Active" ||
    item.status === true;

  let created = "-";
  if (item.created_at) {
    try {
      created = new Date(item.created_at).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      created = item.created_at;
    }
  } else if (item.createdAt) {
    created = item.createdAt;
  }

  return {
    id: Number(item.id),
    user_id: item.user_id ? Number(item.user_id) : undefined,
    business_name: item.business_name || "",
    owner_name: item.owner_name || "",
    phone: item.phone || "",
    email: item.email || "",
    reference_by: item.reference_by || null,
    logo: resolveImageUrl(item.logo),
    description: item.description || null,
    offers: item.offers || null,
    total_distance_cover: item.total_distance_cover ?? null,
    delivery_free_km: item.delivery_free_km ?? null,
    delivery_charge_per_km: item.delivery_charge_per_km ?? null,
    delivery_time: item.delivery_time || null,
    service_area: Number(item.service_area) === 2 ? 2 : 1,
    pin_code: item.pin_code || null,
    local_address: item.local_address || null,
    status: isAct ? "Active" : "Inactive",
    createdAt: created,
    created_at: item.created_at,
    updated_at: item.updated_at,
    vendor_categories: Array.isArray(item.vendor_categories)
      ? item.vendor_categories.map((assignment: any) => ({
          category_id: Number(assignment.category_id),
          subcategory_id:
            assignment.subcategory_id === null ||
            assignment.subcategory_id === undefined
              ? null
              : Number(assignment.subcategory_id),
          category: assignment.category
            ? {
                id: Number(assignment.category.id),
                name: assignment.category.name || "",
                slug: assignment.category.slug || "",
              }
            : null,
          subcategory: assignment.subcategory
            ? {
                id: Number(assignment.subcategory.id),
                name: assignment.subcategory.name || "",
                slug: assignment.subcategory.slug || "",
              }
            : null,
        }))
      : [],
    addresses: item.addresses || [],
    bankDetails: item.bankDetails || [],
    raw: item,
  };
};

export const vendorService = {
  /**
   * Fetch paginated vendors
   */
  async getAll(params?: VendorFilterParams): Promise<PaginatedData<Vendor>> {
    const query = new URLSearchParams();
    if (params?.search && params.search.trim()) query.append("search", params.search.trim());
    if (params?.status && params.status !== "All") {
      query.append("status", params.status === "Active" ? "1" : "0");
    }
    if (params?.service_area !== undefined && params?.service_area !== null && String(params.service_area) !== "" && params.service_area !== "All") {
      query.append("service_area", String(params.service_area));
    }
    if (params?.user_id) query.append("user_id", String(params.user_id));
    if (params?.page) query.append("page", String(params.page));
    if (params?.per_page) query.append("per_page", String(params.per_page));

    const endpoint = query.toString() ? `/vendors?${query.toString()}` : "/vendors";
    const res = await api.get<ApiResponse<PaginatedData<any>>>(endpoint);

    const paginated = res?.data || {
      current_page: 1,
      data: [],
      from: 0,
      last_page: 1,
      per_page: 10,
      to: 0,
      total: 0,
      first_page_url: "",
      last_page_url: "",
      links: [],
      next_page_url: null,
      path: "",
      prev_page_url: null,
    };

    return {
      ...paginated,
      data: (paginated.data || []).map(formatVendor),
    };
  },

  /**
   * Fetch single vendor by ID
   */
  async getById(id: number | string): Promise<Vendor | null> {
    const res = await api.get<ApiResponse<any>>(`/vendors/${id}`);
    if (res?.data) {
      return formatVendor(res.data);
    }
    return null;
  },

  /**
   * Create vendor (supports FormData with logo)
   */
  async create(data: FormData | object): Promise<any> {
    return api.post("/vendors", data);
  },

  /**
   * Update vendor (supports FormData with logo)
   */
  async update(id: number | string, data: FormData | object): Promise<any> {
    return api.post(`/vendors/${id}`, data);
  },

  /**
   * Delete vendor
   */
  async delete(id: number | string): Promise<any> {
    return api.delete(`/vendors/${id}`);
  },

  /**
   * Toggle vendor status
   */
  async toggleStatus(id: number | string): Promise<any> {
    return api.get(`/vendors/${id}/status`);
  },

  /**
   * Options for AsyncSelect
   */
  async getOptions(search = "", page = 1) {
    const res = await this.getAll({ search: search.trim() || undefined, page });
    const options = (res.data || []).map((v) => ({
      value: String(v.id),
      label: v.business_name || v.owner_name || `Vendor #${v.id}`,
      subLabel: v.owner_name ? `Owner: ${v.owner_name}` : undefined,
      data: v,
    }));
    const hasMore = (res.current_page || 1) < (res.last_page || 1);
    return { options, hasMore };
  },
};

export default vendorService;
