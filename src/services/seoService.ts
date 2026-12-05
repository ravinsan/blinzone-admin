import { api } from "./apiClient";
import type { ApiResponse, PaginatedData } from "@/types/api";
import type {
  CreateSeoPagePayload,
  SeoPage,
  SeoPageFilterParams,
  SeoPageType,
  UpdateSeoPagePayload,
} from "@/types/seo";

const formatDate = (value?: string | null): string => {
  if (!value) return "-";
  try {
    return new Date(value).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return value;
  }
};

export const formatSeoPage = (item: any): SeoPage => {
  const pageTypeNum = Number(item.page_type ?? 0);
  const pageType: SeoPageType =
    pageTypeNum === 1 ? 1 : pageTypeNum === 2 ? 2 : 0;

  return {
    id: Number(item.id),
    page_id: Number(item.page_id),
    page_type: pageType,
    meta_title: item.meta_title ?? null,
    meta_keyword: item.meta_keyword ?? null,
    meta_description: item.meta_description ?? null,
    page_details: item.page_details ?? null,
    created_at: item.created_at,
    updated_at: item.updated_at,
    createdAt: formatDate(item.created_at),
  };
};

export const getSeoPageTypeLabel = (type: number): string => {
  if (type === 1) return "Sub Category";
  if (type === 2) return "Service";
  return "Content Page";
};

export const seoService = {
  /**
   * Fetch paginated SEO pages with optional exact-slug search_term
   */
  async getAll(params?: SeoPageFilterParams): Promise<PaginatedData<SeoPage>> {
    const query = new URLSearchParams();
    if (params?.search_term && params.search_term.trim()) {
      query.append("search_term", params.search_term.trim());
    }
    if (params?.page) {
      query.append("page", String(params.page));
    }
    if (params?.per_page) {
      query.append("per_page", String(params.per_page));
    }

    const endpoint = query.toString()
      ? `/seo-pages?${query.toString()}`
      : "/seo-pages";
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
      data: (paginated.data || []).map(formatSeoPage),
    };
  },

  /**
   * Fetch single SEO record by ID
   * Note: SeoPageController::show wraps the record inside `res.data.edit`
   */
  async getById(id: number | string): Promise<SeoPage | null> {
    const res = await api.get<ApiResponse<any>>(`/seo-pages/${id}`);
    const raw = res?.data?.edit ?? res?.data;
    if (raw && raw.id !== undefined) {
      return formatSeoPage(raw);
    }
    return null;
  },

  /**
   * Create new SEO metadata entry
   */
  async create(payload: CreateSeoPagePayload): Promise<any> {
    return api.post("/seo-pages", payload);
  },

  /**
   * Update existing SEO metadata entry (PUT /seo-pages/{id})
   */
  async update(
    id: number | string,
    payload: UpdateSeoPagePayload
  ): Promise<any> {
    return api.put(`/seo-pages/${id}`, payload);
  },

  /**
   * Delete SEO metadata entry
   */
  async delete(id: number | string): Promise<any> {
    return api.delete(`/seo-pages/${id}`);
  },
};

export default seoService;
