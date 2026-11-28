import { api } from "./apiClient";
import type { ApiResponse, PaginatedData } from "../types/api";
import type { Service, ServiceFilterParams } from "../types/service";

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

export const formatService = (item: any): Service => {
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
    vendor_id: Number(item.vendor_id),
    category_id: Number(item.category_id),
    subcategory_id: item.subcategory_id ? Number(item.subcategory_id) : null,
    unit_id: item.unit_id ? Number(item.unit_id) : null,
    name: item.name || "",
    slug: item.slug || "",
    short_description: item.short_description || null,
    description: item.description || null,
    price: item.price ?? null,
    max_price: item.max_price ?? null,
    image: resolveImageUrl(item.image),
    experience: item.experience || null,
    service_area: item.service_area || null,
    pincode: item.pincode || null,
    status: isAct ? "Active" : "Inactive",
    is_verified: Boolean(item.is_verified),
    createdAt: created,
    created_at: item.created_at,
    updated_at: item.updated_at,
    vendor: item.vendor || null,
    category: item.category || null,
    subcategory: item.subcategory || null,
    unit: item.unit || null,
    raw: item,
  };
};

export const serviceService = {
  /**
   * Fetch paginated services with filter parameters
   */
  async getAll(params?: ServiceFilterParams): Promise<PaginatedData<Service>> {
    const query = new URLSearchParams();
    if (params?.search && params.search.trim()) {
      query.append("search", params.search.trim());
    }
    if (params?.vendor_id && params.vendor_id !== "All") {
      query.append("vendor_id", String(params.vendor_id));
    }
    if (params?.category_id && params.category_id !== "All") {
      query.append("category_id", String(params.category_id));
    }
    if (params?.subcategory_id && params.subcategory_id !== "All") {
      query.append("subcategory_id", String(params.subcategory_id));
    }
    if (params?.status && params.status !== "All") {
      query.append("status", params.status === "Active" ? "1" : "0");
    }
    if (params?.is_verified !== undefined && params.is_verified !== "All") {
      query.append("is_verified", params.is_verified === true || params.is_verified === "1" ? "1" : "0");
    }
    if (params?.page) {
      query.append("page", String(params.page));
    }
    if (params?.per_page) {
      query.append("per_page", String(params.per_page));
    }

    const endpoint = query.toString() ? `/services?${query.toString()}` : "/services";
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
      data: (paginated.data || []).map(formatService),
    };
  },

  /**
   * Fetch single service by ID
   */
  async getById(id: number | string): Promise<Service | null> {
    const res = await api.get<ApiResponse<any>>(`/services/${id}`);
    if (res?.data) {
      return formatService(res.data);
    }
    return null;
  },

  /**
   * Create a new service (supports FormData with file upload)
   */
  async create(payload: FormData | object): Promise<any> {
    return api.post("/services", payload);
  },

  /**
   * Update service (supports FormData with file upload)
   */
  async update(id: number | string, payload: FormData | object): Promise<any> {
    return api.post(`/services/${id}`, payload);
  },

  /**
   * Delete service
   */
  async delete(id: number | string): Promise<any> {
    return api.delete(`/services/${id}`);
  },

  /**
   * Toggle service status
   */
  async toggleStatus(id: number | string): Promise<any> {
    return api.get(`/services/${id}/status`);
  },
};

export default serviceService;
