import type { ApiResponse } from "@/types/api";
import { api } from "./apiClient";

export interface DashboardEnquiry {
  id: number;
  name: string;
  address?: string | null;
  pincode?: string | null;
  status: string | number;
  created_at?: string | null;
  service?: {
    name: string;
  } | null;
}

export interface DashboardSummary {
  total_enquiries: number;
  total_categories: number;
  total_vendors: number;
  total_services: number;
  recent_enquiries: DashboardEnquiry[];
}

export const dashboardService = {
  async getSummary(): Promise<DashboardSummary> {
    const response = await api.get<ApiResponse<DashboardSummary>>(
      "/dashboard-count"
    );

    if (!response.status || !response.data) {
      throw new Error(response.message || "Failed to load dashboard data.");
    }

    return response.data;
  },
};

export default dashboardService;
