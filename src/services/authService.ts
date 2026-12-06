import { api } from "./apiClient";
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
    credentials: LoginCredentials,
    rememberMe = false
  ): Promise<ApiResponse<LoginResponseData>> {
    const response = await api.post<ApiResponse<LoginResponseData>>(
      "/login",
      credentials
    );

    if (response.status && response.data?.token) {
      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem("admin_token", response.data.token);
      storage.setItem("admin_user", JSON.stringify(response.data.user));
      storage.setItem("blinzone_admin", "true");
    }

    return response;
  },

  async logout(): Promise<void> {
    try {
      await api.post("/logout");
    } catch {
      // Ignore network errors on logout
    } finally {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_user");
      localStorage.removeItem("blinzone_admin");
      sessionStorage.removeItem("admin_token");
      sessionStorage.removeItem("admin_user");
      sessionStorage.removeItem("blinzone_admin");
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
    return (
      localStorage.getItem("admin_token") ||
      sessionStorage.getItem("admin_token")
    );
  },

  getCurrentUser(): AdminUser | null {
    const userStr =
      localStorage.getItem("admin_user") ||
      sessionStorage.getItem("admin_user");
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  isAuthenticated(): boolean {
    return (
      !!this.getToken() ||
      localStorage.getItem("blinzone_admin") === "true" ||
      sessionStorage.getItem("blinzone_admin") === "true"
    );
  },
};

export default authService;
