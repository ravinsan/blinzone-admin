import { api } from "./apiClient";
import type { ApiResponse, PaginatedData } from "../types/api";
import type { Country, CountryFilterParams } from "../types/country";

export const formatCountry = (item: any): Country => {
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
    code: item.code || null,
    status: isAct ? "Active" : "Inactive",
    createdAt: created,
    created_at: item.created_at,
    updated_at: item.updated_at,
    raw: item,
  };
};

export const countryService = {
  /**
   * Fetch paginated countries from server with filter parameters
   */
  async getAll(params?: CountryFilterParams): Promise<PaginatedData<Country>> {
    const query = new URLSearchParams();
    if (params?.search && params.search.trim()) {
      query.append("search", params.search.trim());
    }
    if (params?.status && params.status !== "All") {
      query.append("status", params.status === "Active" ? "1" : "0");
    }
    if (params?.page) {
      query.append("page", String(params.page));
    }
    if (params?.per_page) {
      query.append("per_page", String(params.per_page));
    }

    const endpoint = query.toString() ? `/countries?${query.toString()}` : "/countries";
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
      data: (paginated.data || []).map(formatCountry),
    };
  },

  /**
   * Search and paginate countries for AsyncSelect with debouncing and infinite scroll
   */
  async getOptions(
    search = "",
    page = 1
  ): Promise<{
    options: Array<{ value: string; label: string; subLabel?: string; data?: any }>;
    hasMore: boolean;
  }> {
    const res = await this.getAll({
      search: search.trim() || undefined,
      page,
    });
    const options = (res.data || []).map((c) => ({
      value: String(c.id),
      label: c.name,
      subLabel: c.code || undefined,
      data: c,
    }));
    const hasMore = (res.current_page || 1) < (res.last_page || 1);
    return { options, hasMore };
  },

  /**
   * Fetch countries for dropdown lists (using default API response)
   */
  async getAllList(): Promise<Country[]> {
    const res = await api.get<ApiResponse<PaginatedData<any>>>("/countries");
    const list = res?.data?.data || [];
    return list.map(formatCountry);
  },

  /**
   * Fetch single country by ID
   */
  async getById(id: number | string): Promise<Country | null> {
    const res = await api.get<ApiResponse<any>>(`/countries/${id}`);
    if (res?.data) {
      return formatCountry(res.data);
    }
    return null;
  },

  /**
   * Create country
   */
  async create(data: { name: string; code?: string | null; status?: number | boolean }): Promise<any> {
    return api.post("/countries", data);
  },

  /**
   * Update country (POST /countries/{id})
   */
  async update(id: number | string, data: { name?: string; code?: string | null; status?: number | boolean }): Promise<any> {
    return api.post(`/countries/${id}`, data);
  },

  /**
   * Delete country (DELETE /countries/{id})
   */
  async delete(id: number | string): Promise<any> {
    return api.delete(`/countries/${id}`);
  },

  /**
   * Toggle country status
   */
  async toggleStatus(country: Country): Promise<any> {
    const newStatus = country.status === "Active" ? 0 : 1;
    return api.post(`/countries/${country.id}`, { status: newStatus });
  },
};

export default countryService;
