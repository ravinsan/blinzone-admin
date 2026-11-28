import { api } from "./apiClient";
import type { ApiResponse } from "../types/api";
import type { AdminAccount, AdminAccountFilterParams } from "../types/user";

export const formatUser = (item: any): AdminAccount => {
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
  }

  return {
    id: Number(item.id),
    name: item.name || "",
    email: item.email || "",
    mobile: item.mobile || null,
    role_id: Number(item.role_id) || 0,
    reporting_head_id: item.reporting_head_id ? Number(item.reporting_head_id) : null,
    profile_picture: item.profile_picture || null,
    status: isAct ? "Active" : "Inactive",
    raw_status: item.status,
    createdAt: created,
    created_at: item.created_at,
    updated_at: item.updated_at,
    role: item.role ? { id: Number(item.role.id), name: item.role.name } : null,
  };
};

export const userService = {
  async getAll(params?: AdminAccountFilterParams): Promise<{
    data: AdminAccount[];
    total: number;
    current_page: number;
    last_page: number;
    per_page: number;
  }> {
    const res = await api.get<ApiResponse<any[]>>("/users");
    let list = (res?.data || []).map(formatUser);

    if (params?.search && params.search.trim()) {
      const q = params.search.trim().toLowerCase();
      list = list.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.mobile && u.mobile.includes(q))
      );
    }

    if (params?.role_id && params.role_id !== "All") {
      list = list.filter((u) => String(u.role_id) === String(params.role_id));
    }

    if (params?.status && params.status !== "All") {
      list = list.filter((u) => u.status === params.status);
    }

    const total = list.length;
    const perPage = params?.per_page || 10;
    const currentPage = params?.page || 1;
    const lastPage = Math.max(1, Math.ceil(total / perPage));
    const data = list.slice((currentPage - 1) * perPage, currentPage * perPage);

    return {
      data,
      total,
      current_page: currentPage,
      last_page: lastPage,
      per_page: perPage,
    };
  },

  async getById(id: number | string): Promise<{
    user: AdminAccount | null;
    roles: any[];
    reportingUsers: any[];
  }> {
    const res = await api.get<ApiResponse<any>>(`/users/${id}`);
    const raw = res?.data;
    let user: AdminAccount | null = null;
    let roles: any[] = [];
    let reportingUsers: any[] = [];

    if (raw && typeof raw === "object") {
      if (raw.User) {
        user = formatUser(raw.User);
        roles = Array.isArray(raw.roles) ? raw.roles : [];
        reportingUsers = Array.isArray(raw.reportingusers) ? raw.reportingusers : [];
      } else {
        user = formatUser(raw);
      }
    }

    return { user, roles, reportingUsers };
  },

  async create(data: FormData): Promise<any> {
    return api.post("/users", data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  async update(id: number | string, data: FormData): Promise<any> {
    return api.post(`/users/${id}`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  async delete(id: number | string): Promise<any> {
    return api.delete(`/users/${id}`);
  },

  async toggleStatus(id: number | string): Promise<any> {
    return api.get(`/users/status/${id}`);
  },
};

export default userService;
