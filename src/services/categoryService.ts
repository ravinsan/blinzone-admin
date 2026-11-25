import { api } from "./apiClient";
import type { ApiResponse, PaginatedData } from "../types/api";

export interface CategoryItem {
  id: number;
  name: string;
  slug: string;
  parent: string;
  parent_id?: number | null;
  image?: string | null;
  description: string;
  status: "Active" | "Inactive";
  createdAt: string;
  raw?: any;
}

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

/**
 * Normalizes backend category data before passing it to the UI.
 * Prefixes the image with the storage base URL automatically.
 */
export const formatCategory = (item: any): CategoryItem => {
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
    name: item.name || "",
    slug: item.slug || "",
    parent:
      item.parent?.name ||
      (typeof item.parent === "string" && item.parent
        ? item.parent
        : "Main Category"),
    parent_id: item.parent_id ?? null,
    image: resolveImageUrl(item.image),
    description: item.description || "",
    status: isAct ? "Active" : "Inactive",
    createdAt: created,
    raw: item,
  };
};

export const categoryService = {
  /**
   * Fetch categories from server, letting server handle pagination automatically
   */
  async getAll(params?: {
    search?: string;
    status?: string;
    parent_id?: string | number;
    page?: number;
    per_page?: number;
  }): Promise<CategoryItem[]> {
    const query = new URLSearchParams();
    if (params?.search) query.append("search", params.search);
    if (params?.status && params.status !== "All") {
      query.append("status", params.status === "Active" ? "1" : "0");
    }
    if (params?.parent_id && params.parent_id !== "All") {
      query.append("parent_id", String(params.parent_id));
    }
    if (params?.page) {
      query.append("page", String(params.page));
    }
    if (params?.per_page) {
      query.append("per_page", String(params.per_page));
    }

    const endpoint = query.toString() ? `/categories?${query.toString()}` : "/categories";
    const res = await api.get<ApiResponse<PaginatedData<any>>>(endpoint);
    const list = res?.data?.data || [];
    return list.map(formatCategory);
  },

  /**
   * Fetch single category by ID with prefixed image
   */
  async getById(id: number | string): Promise<CategoryItem | null> {
    const res = await api.get<ApiResponse<any>>(`/categories/${id}`);
    if (res?.data) {
      return formatCategory(res.data);
    }
    return null;
  },

  /**
   * Create category
   */
  async create(data: FormData | Record<string, any>): Promise<any> {
    const headers = data instanceof FormData ? { "Content-Type": "multipart/form-data" } : undefined;
    return api.post("/categories", data, { headers });
  },

  /**
   * Update category
   */
  async update(id: number | string, data: FormData | Record<string, any>): Promise<any> {
    const headers = data instanceof FormData ? { "Content-Type": "multipart/form-data" } : undefined;
    return api.post(`/categories/${id}`, data, { headers });
  },

  /**
   * Delete category
   */
  async delete(id: number | string): Promise<any> {
    return api.delete(`/categories/${id}`);
  },

  /**
   * Toggle status
   */
  async toggleStatus(id: number | string): Promise<any> {
    return api.get(`/categories/${id}/status`);
  },
};

export default categoryService;
