import { api } from "./apiClient";
import type { ApiResponse, PaginatedData } from "../types/api";

export interface VendorItem {
  id: number;
  business_name: string;
  owner_name?: string;
  phone?: string;
  email?: string;
  status?: any;
}

export const vendorService = {
  /**
   * Fetch paginated vendors
   */
  async getAll(params?: { search?: string; page?: number; per_page?: number }): Promise<PaginatedData<VendorItem>> {
    const query = new URLSearchParams();
    if (params?.search) query.append("search", params.search);
    if (params?.page) query.append("page", String(params.page));
    if (params?.per_page) query.append("per_page", String(params.per_page));

    const endpoint = query.toString() ? `/vendors?${query.toString()}` : "/vendors";
    const res = await api.get<ApiResponse<PaginatedData<any>>>(endpoint);
    return res?.data || {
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
  },

  /**
   * Options for AsyncSelect
   */
  async getOptions(search = "", page = 1) {
    const res = await this.getAll({ search: search.trim() || undefined, page });
    const options = (res.data || []).map((v: any) => ({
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
