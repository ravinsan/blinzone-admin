import { api } from "./apiClient";
import type { ApiResponse } from "../types/api";
import type { City } from "../types/city";

export const formatCity = (item: any): City => {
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
    state_id: Number(item.state_id),
    name: item.name || "",
    status: isAct ? "Active" : "Inactive",
    createdAt: created,
    created_at: item.created_at,
    updated_at: item.updated_at,
    raw: item,
  };
};

export const cityService = {
  /**
   * Fetch all cities for a specific state
   */
  async getByState(stateId: number | string): Promise<City[]> {
    if (!stateId) return [];
    const res = await api.get<ApiResponse<any[]>>(`/cities/${stateId}`);
    const list = res?.data || [];
    return Array.isArray(list) ? list.map(formatCity) : [];
  },

  /**
   * Fetch single city by ID and State ID
   */
  async getById(id: number | string, stateId: number | string): Promise<City | null> {
    if (!id || !stateId) return null;
    const res = await api.get<ApiResponse<any>>(`/cities/${id}/${stateId}`);
    if (res?.data) {
      return formatCity(res.data);
    }
    return null;
  },

  /**
   * Create a new city under a state
   */
  async create(
    stateId: number | string,
    data: { name: string; status?: number | boolean }
  ): Promise<any> {
    return api.post(`/cities/${stateId}`, data);
  },

  /**
   * Update city
   */
  async update(
    id: number | string,
    stateId: number | string,
    data: { name?: string; status?: number | boolean }
  ): Promise<any> {
    return api.post(`/cities/${id}/${stateId}`, data);
  },

  /**
   * Delete city
   */
  async delete(id: number | string, stateId: number | string): Promise<any> {
    return api.delete(`/cities/${id}/${stateId}`);
  },

  /**
   * Toggle status
   */
  async toggleStatus(
    id: number | string,
    stateId: number | string,
    currentStatus: "Active" | "Inactive" | boolean
  ): Promise<any> {
    const isAct = currentStatus === "Active" || currentStatus === true;
    return this.update(id, stateId, { status: isAct ? 0 : 1 });
  },
};

export default cityService;
