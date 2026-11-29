import { api } from "./apiClient";
import type { ApiResponse } from "../types/api";
import type { State } from "../types/state";

export const formatState = (item: any): State => {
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
    country_id: Number(item.country_id),
    name: item.name || "",
    code: item.code || null,
    status: isAct ? "Active" : "Inactive",
    createdAt: created,
    created_at: item.created_at,
    updated_at: item.updated_at,
    raw: item,
  };
};

export const stateService = {
  /**
   * Fetch all states for a specific country
   */
  async getByCountry(countryId: number | string): Promise<State[]> {
    if (!countryId) return [];
    const res = await api.get<ApiResponse<any[]>>(`/states/${countryId}`);
    const list = res?.data || [];
    return Array.isArray(list) ? list.map(formatState) : [];
  },

  /**
   * Fetch single state by ID and Country ID
   */
  async getById(id: number | string, countryId: number | string): Promise<State | null> {
    if (!id || !countryId) return null;
    const res = await api.get<ApiResponse<any>>(`/states/${id}/${countryId}`);
    if (res?.data) {
      return formatState(res.data);
    }
    return null;
  },

  /**
   * Create a new state under a country
   */
  async create(
    countryId: number | string,
    data: { name: string; code?: string | null; status?: number | boolean }
  ): Promise<any> {
    return api.post(`/states/${countryId}`, data);
  },

  /**
   * Update state
   */
  async update(
    id: number | string,
    countryId: number | string,
    data: { name?: string; code?: string | null; status?: number | boolean }
  ): Promise<any> {
    return api.post(`/states/${id}/${countryId}`, data);
  },

  /**
   * Delete state
   */
  async delete(id: number | string, countryId: number | string): Promise<any> {
    return api.delete(`/states/${id}/${countryId}`);
  },

  /**
   * Toggle status
   */
  async toggleStatus(
    id: number | string,
    countryId: number | string,
    currentStatus: "Active" | "Inactive" | boolean
  ): Promise<any> {
    const isAct = currentStatus === "Active" || currentStatus === true;
    return this.update(id, countryId, { status: isAct ? 0 : 1 });
  },
};

export default stateService;
