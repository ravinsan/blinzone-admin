import { api } from "./apiClient";
import type { ApiResponse } from "../types/api";

export interface UnitItem {
  id: number;
  name: string;
  short_name?: string;
  slug?: string;
  status?: any;
}

export const unitService = {
  /**
   * Fetch all active units
   */
  async getAll(): Promise<UnitItem[]> {
    const res = await api.get<ApiResponse<UnitItem[]>>("/units");
    const list = res?.data || [];
    return Array.isArray(list) ? list : [];
  },
};

export default unitService;
