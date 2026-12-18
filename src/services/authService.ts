import { api, clearAuthStorage } from "./apiClient";
import type { ApiResponse } from "@/types/api";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  mobile?: string | null;
  status?: number;
  role_id?: number;
  created_at?: string;
  updated_at?: string;
}

export interface LoginResponseData {
  token: string;
  user: AdminUser;
}

export const authService = {
  async login(
    credentials: LoginCredentials
  ): Promise<ApiResponse<LoginResponseData>> {
    const response = await api.post<ApiResponse<LoginResponseData>>(
      "/login",
      credentials
    );

    if (response.status && response.data?.token) {
      localStorage.setItem("admin_token", response.data.token);
      localStorage.setItem("admin_user", JSON.stringify(response.data.user));
    }

    return response;
  },

  async logout(): Promise<void> {
    try {
      await api.post("/logout");
    } catch {
      // Ignore network errors on logout
    } finally {
      clearAuthStorage();
    }
  },

  async getProfile(): Promise<ApiResponse<AdminUser>> {
    return api.get<ApiResponse<AdminUser>>("/profile");
  },

  async updateProfile(data: {
    name: string;
    mobile: string;
  }): Promise<ApiResponse<AdminUser>> {
    return api.post<ApiResponse<AdminUser>>("/profile", data);
  },

  async updatePassword(data: {
    current_password: string;
    new_password: string;
    new_password_confirmation: string;
  }): Promise<ApiResponse<unknown>> {
    return api.post<ApiResponse<unknown>>("/change-password", data);
  },

  getToken(): string | null {
    return localStorage.getItem("admin_token");
  },

  getCurrentUser(): AdminUser | null {
    const userStr = localStorage.getItem("admin_user");
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  setCurrentUser(user: AdminUser): void {
    localStorage.setItem("admin_user", JSON.stringify(user));
  },

  isAuthenticated(): boolean {
    return Boolean(this.getToken());
  },
};

export default authService;
