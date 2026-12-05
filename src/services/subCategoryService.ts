import { api } from "./apiClient";
import type { ApiResponse, PaginatedData } from "@/types/api";
import type { SubCategory, SubCategoryFilterParams } from "@/types/subcategory";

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

export const formatSubCategory = (item: any): SubCategory => {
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
    parent_id: Number(item.parent_id),
    parent: item.parent
      ? {
          id: Number(item.parent.id),
          name: item.parent.name || "",
          slug: item.parent.slug || "",
          image: resolveImageUrl(item.parent.image),
        }
      : null,
    image: resolveImageUrl(item.image),
    description: item.description || null,
    order_no:
      item.order_no !== null && item.order_no !== undefined
        ? Number(item.order_no)
        : null,
    status: isAct ? "Active" : "Inactive",
    createdAt: created,
    created_at: item.created_at,
    updated_at: item.updated_at,
    raw: item,
  };
};

export const subCategoryService = {
  /**
   * Fetch paginated subcategories with search and filters
   */
  async getAll(params?: SubCategoryFilterParams): Promise<PaginatedData<SubCategory>> {
    const query = new URLSearchParams();
    if (params?.search && params.search.trim()) {
      query.append("search", params.search.trim());
    }
    if (params?.status && params.status !== "All") {
      query.append("status", params.status === "Active" ? "1" : "0");
    }
    if (params?.parent_id && params.parent_id !== "All") {
      query.append("parent_id", String(params.parent_id));
    }

    // If specific parent_id is requested, backend filters directly
    if (params?.parent_id && params.parent_id !== "All") {
      if (params?.page) query.append("page", String(params.page));
      if (params?.per_page) query.append("per_page", String(params.per_page));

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
        data: (paginated.data || []).map(formatSubCategory),
      };
    }

    // When showing all subcategories, fetch with large per_page and filter those with parent_id != null
    query.append("per_page", "100");
    const endpoint = `/categories?${query.toString()}`;
    const res = await api.get<ApiResponse<PaginatedData<any>>>(endpoint);
    const list = res?.data?.data || [];

    // Keep only items that have a parent_id (meaning they are subcategories)
    let subCategories = list
      .filter((item: any) => item.parent_id !== null && item.parent_id !== undefined && Number(item.parent_id) > 0)
      .map(formatSubCategory);

    // Filter by search client-side if needed
    if (params?.search && params.search.trim()) {
      const q = params.search.trim().toLowerCase();
      subCategories = subCategories.filter(
        (s) => s.name.toLowerCase().includes(q) || s.slug.toLowerCase().includes(q)
      );
    }

    // Filter by status client-side if needed
    if (params?.status && params.status !== "All") {
      subCategories = subCategories.filter((s) => s.status === params.status);
    }

    const total = subCategories.length;
    const perPage = params?.per_page || 10;
    const currentPage = params?.page || 1;
    const lastPage = Math.max(1, Math.ceil(total / perPage));

    const from = total > 0 ? (currentPage - 1) * perPage + 1 : 0;
    const to = total > 0 ? Math.min(currentPage * perPage, total) : 0;

    const data = subCategories.slice((currentPage - 1) * perPage, currentPage * perPage);

    return {
      current_page: currentPage,
      data,
      from,
      last_page: lastPage,
      per_page: perPage,
      to,
      total,
      first_page_url: "",
      last_page_url: "",
      links: [],
      next_page_url: null,
      path: "",
      prev_page_url: null,
    };
  },

  /**
   * Fetch all subcategories for a given parent category ID (uses backend endpoint)
   */
  async getByParent(parentId: number | string): Promise<SubCategory[]> {
    if (!parentId) return [];
    const res = await api.get<ApiResponse<any[]>>(`/categories/sub-categories/${parentId}`);
    const list = res?.data || [];
    return Array.isArray(list) ? list.map(formatSubCategory) : [];
  },

  /**
   * Fetch all main/parent categories (where parent_id is null) for dropdowns
   */
  async getParentCategories(): Promise<{ id: number; name: string; slug: string }[]> {
    const res = await api.get<ApiResponse<PaginatedData<any>>>("/categories?per_page=100");
    const list = res?.data?.data || [];
    return list
      .filter((item: any) => !item.parent_id || Number(item.parent_id) === 0)
      .map((item: any) => ({
        id: Number(item.id),
        name: item.name || "",
        slug: item.slug || "",
      }));
  },

  /**
   * Fetch single subcategory by ID
   */
  async getById(id: number | string): Promise<SubCategory | null> {
    const res = await api.get<ApiResponse<any>>(`/categories/${id}`);
    if (res?.data) {
      return formatSubCategory(res.data);
    }
    return null;
  },

  /**
   * Create subcategory (requires FormData for image file)
   */
  async create(data: FormData | Record<string, any>): Promise<any> {
    const headers = data instanceof FormData ? { "Content-Type": "multipart/form-data" } : undefined;
    return api.post("/categories", data, { headers });
  },

  /**
   * Update subcategory (POST /categories/{id})
   */
  async update(id: number | string, data: FormData | Record<string, any>): Promise<any> {
    const headers = data instanceof FormData ? { "Content-Type": "multipart/form-data" } : undefined;
    return api.post(`/categories/${id}`, data, { headers });
  },

  /**
   * Delete subcategory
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
   * Parent category options for AsyncSelect
   */
  async getParentOptions(search = "", _page = 1) {
    const list = await this.getParentCategories();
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

export default subCategoryService;
