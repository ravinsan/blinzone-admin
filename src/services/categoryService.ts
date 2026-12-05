import { api } from "./apiClient";
import type { ApiResponse, PaginatedData } from "@/types/api";

export interface CategoryItem {
  id: number;
  name: string;
  slug: string;
  parent: string;
  parent_id?: number | null;
  image?: string | null;
  description: string;
  order_no?: number | null;
  status: "Active" | "Inactive";
  createdAt: string;
  raw?: any;
}

export interface ParentCategoryOption {
  id: number;
  name: string;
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
    order_no:
      item.order_no !== null && item.order_no !== undefined
        ? Number(item.order_no)
        : null,
    status: isAct ? "Active" : "Inactive",
    createdAt: created,
    raw: item,
  };
};

export interface CategoryFilterParams {
  search?: string;
  status?: string;
  parent_id?: string | number;
  page?: number;
  per_page?: number;
}

export const categoryService = {
  /**
   * Fetch paginated categories from server with filters
   */
  async getAll(params?: CategoryFilterParams): Promise<PaginatedData<CategoryItem>> {
    const query = new URLSearchParams();
    if (params?.search && params.search.trim()) {
      query.append("search", params.search.trim());
    }
    if (params?.status && params.status !== "All") {
      query.append("status", params.status === "Active" ? "1" : "0");
    }
    if (params?.parent_id !== undefined && params.parent_id !== "All") {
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
      data: (paginated.data || []).map(formatCategory),
    };
  },

  /**
   * Fetch categories list for dropdowns (using default API response)
   */
  async getAllList(): Promise<CategoryItem[]> {
    const res = await api.get<ApiResponse<PaginatedData<any>>>("/categories");
    const list = res?.data?.data || [];
    return list.map(formatCategory);
  },

  async getParentCategories(): Promise<ParentCategoryOption[]> {
    const res = await api.get<ApiResponse<ParentCategoryOption[]>>("/parent-categories");
    if (!Array.isArray(res?.data)) {
      throw new Error("Invalid parent categories response.");
    }
    return res.data;
  },

  /**
   * Fetch sub-categories for a specific parent category
   */
  async getSubCategories(parentId: number | string): Promise<CategoryItem[]> {
    if (!parentId) return [];
    const res = await api.get<ApiResponse<any[]>>(`/categories/sub-categories/${parentId}`);
    const list = res?.data || [];
    return Array.isArray(list) ? list.map(formatCategory) : [];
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
  /**
   * Options for AsyncSelect
   */
  async getOptions(search = "", _page = 1) {
    const categories = await this.getParentCategories();
    const query = search.trim().toLowerCase();
    const filtered = query
      ? categories.filter((category) => category.name.toLowerCase().includes(query))
      : categories;
    const options = filtered.map((category) => {
      const data: CategoryItem = {
        id: Number(category.id),
        name: category.name,
        slug: "",
        parent: "Main Category",
        parent_id: 0,
        description: "",
        status: "Active",
        createdAt: "-",
      };
      return {
        value: String(category.id),
        label: category.name,
        data,
      };
    });
    return { options, hasMore: false };
  },

  /**
   * SubCategory options for AsyncSelect given a parent category ID
   */
  async getSubCategoryOptions(parentId: number | string, search = "", _page = 1) {
    if (!parentId) {
      return { options: [], hasMore: false };
    }
    const list = await this.getSubCategories(parentId);
    const q = search.trim().toLowerCase();
    const filtered = q ? list.filter((item) => item.name.toLowerCase().includes(q)) : list;
    const options = filtered.map((item) => ({
      value: String(item.id),
      label: item.name,
      subLabel: item.slug ? `Slug: ${item.slug}` : undefined,
      data: item,
    }));
    return { options, hasMore: false };
  },
};

export default categoryService;
