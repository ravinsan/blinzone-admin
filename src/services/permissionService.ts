import { api } from "./apiClient";
import type { ApiResponse } from "@/types/api";
import type { Permission, PermissionFilterParams } from "@/types/permission";

export const formatPermission = (item: any): Permission => {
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
    url: item.url || "",
    menu_id: Number(item.menu_id) || 0,
    sub_menu_id: item.sub_menu_id ? Number(item.sub_menu_id) : null,
    guard_name: item.guard_name || "web",
    status: isAct ? "Active" : "Inactive",
    raw_status: item.status,
    createdAt: created,
    created_at: item.created_at,
    updated_at: item.updated_at,
    menu: item.menu || item.Menu ? { id: Number((item.menu || item.Menu).id), name: (item.menu || item.Menu).name } : null,
    subMenu: item.sub_menu || item.SubMenu ? { id: Number((item.sub_menu || item.SubMenu).id), name: (item.sub_menu || item.SubMenu).name } : null,
  };
};

export const permissionService = {
  async getAll(params?: PermissionFilterParams): Promise<{
    data: Permission[];
    total: number;
    current_page: number;
    last_page: number;
    per_page: number;
  }> {
    const res = await api.get<ApiResponse<any[]>>("/permissions");
    let list = (res?.data || []).map(formatPermission);

    if (params?.search && params.search.trim()) {
      const q = params.search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.url.toLowerCase().includes(q) ||
          (p.menu?.name && p.menu.name.toLowerCase().includes(q))
      );
    }

    if (params?.menu_id && params.menu_id !== "All") {
      list = list.filter((p) => String(p.menu_id) === String(params.menu_id));
    }

    if (params?.status && params.status !== "All") {
      list = list.filter((p) => p.status === params.status);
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

  async getById(id: number | string): Promise<Permission | null> {
    const res = await api.get<ApiResponse<any>>(`/permissions/${id}`);
    const perm = res?.data;
    if (perm) {
      return formatPermission(perm);
    }
    return null;
  },

  async create(data: {
    name: string;
    url: string;
    menu_id: number | string;
    sub_menu_id?: number | string | null;
    status?: string | number;
  }): Promise<any> {
    return api.post("/permissions", data);
  },

  async update(
    id: number | string,
    data: {
      name: string;
      url: string;
      menu_id: number | string;
      sub_menu_id?: number | string | null;
      status?: string | number;
    }
  ): Promise<any> {
    return api.put(`/permissions/${id}`, data);
  },

  async delete(id: number | string): Promise<any> {
    return api.delete(`/permissions/${id}`);
  },

  async toggleStatus(id: number | string): Promise<any> {
    return api.get(`/permissions/status/${id}`);
  },

  async getSubMenusByParent(parentId: number | string): Promise<{ id: number; name: string }[]> {
    if (!parentId) return [];
    const res = await api.get<
      ApiResponse<{ id: number; name: string }[] | { submenu?: { id: number; name: string }[] }>
    >(`/menus/sub-menu/${parentId}`);
    if (Array.isArray(res?.data)) return res.data;
    return res?.data?.submenu || [];
  },
};

export default permissionService;
