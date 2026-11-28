import { api } from "./apiClient";
import type { ApiResponse, PaginatedData } from "../types/api";
import type { DeliveryZone, DeliveryZoneFilterParams } from "../types/deliveryZone";

export const formatDeliveryZone = (item: any): DeliveryZone => {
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
    city_name: item.city_name || "",
    pincode: item.pincode || "",
    createdAt: created,
    created_at: item.created_at,
    updated_at: item.updated_at,
    raw: item,
  };
};

export const deliveryZoneService = {
  /**
   * Fetch paginated delivery zones with search and page parameters
   */
  async getAll(params?: DeliveryZoneFilterParams): Promise<PaginatedData<DeliveryZone>> {
    const query = new URLSearchParams();
    if (params?.search && params.search.trim()) {
      query.append("search", params.search.trim());
    }
    if (params?.page) {
      query.append("page", String(params.page));
    }
    if (params?.per_page) {
      query.append("per_page", String(params.per_page));
    }

    const endpoint = query.toString() ? `/delivery-zones?${query.toString()}` : "/delivery-zones";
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
      data: (paginated.data || []).map(formatDeliveryZone),
    };
  },

  /**
   * Options loader for AsyncSelect component
   */
  async getOptions(
    query: string,
    pageNum: number
  ): Promise<{
    options: { value: string; label: string; subLabel?: string; data: any }[];
    hasMore: boolean;
  }> {
    const res = await deliveryZoneService.getAll({
      search: query.trim() || undefined,
      page: pageNum,
      per_page: 10,
    });

    const options = (res.data || []).map((z) => ({
      value: String(z.id),
      label: `${z.city_name} (${z.pincode})`,
      subLabel: `Pincode: ${z.pincode}`,
      data: z,
    }));

    const hasMore = (res.current_page || 1) < (res.last_page || 1);
    return { options, hasMore };
  },

  /**
   * Fetch single delivery zone by ID
   */
  async getById(id: number | string): Promise<DeliveryZone | null> {
    const res = await api.get<ApiResponse<any>>(`/delivery-zones/${id}`);
    if (res?.data) {
      return formatDeliveryZone(res.data);
    }
    return null;
  },

  /**
   * Create a new delivery zone
   */
  async create(data: { city_name: string; pincode: number }): Promise<any> {
    return api.post("/delivery-zones", data);
  },

  /**
   * Update delivery zone
   */
  async update(id: number | string, data: { city_name?: string; pincode?: number }): Promise<any> {
    return api.post(`/delivery-zones/${id}`, data);
  },

  /**
   * Delete delivery zone
   */
  async delete(id: number | string): Promise<any> {
    return api.delete(`/delivery-zones/${id}`);
  },
};

export default deliveryZoneService;
