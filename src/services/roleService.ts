import { api } from "./apiClient";
import type { ApiResponse } from "@/types/api";
import type { Role, RoleFilterParams } from "@/types/role";

export const isSuperAdminRole = (role: Role): boolean => {
  const normalizedName = role.name
    .toLowerCase()
    .replace(/[^a-z]/g, "");

  return role.id === 1 ||
    normalizedName === "superadmin" ||
    normalizedName === "superadministrator";
};

export const formatRole = (item: any): Role => {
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
    guard_name: item.guard_name || "web",
    role_level: item.role_level || "",
    status: isAct ? "Active" : "Inactive",
    raw_status: item.status,
    createdAt: created,
    created_at: item.created_at,
    updated_at: item.updated_at,
  };
};

export const roleService = {
  async getAll(params?: RoleFilterParams): Promise<{
    data: Role[];
    total: number;
    current_page: number;
    last_page: number;
    per_page: number;
  }> {
    const res = await api.get<ApiResponse<any[]>>("/roles");
    let list = (res?.data || []).map(formatRole);

    if (params?.search && params.search.trim()) {
      const q = params.search.trim().toLowerCase();
      list = list.filter((r) => r.name.toLowerCase().includes(q));
    }

    if (params?.status && params.status !== "All") {
      list = list.filter((r) => r.status === params.status);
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
    role: Role | null;
    allRoles: Role[];
    allMenus: any[];
    checkedPermissions: any[];
    roleMenus: number[];
  }> {
    const res = await api.get<ApiResponse<any>>(`/roles/${id}`);
    const raw = res?.data;

    let role: Role | null = null;
    let allRoles: Role[] = [];
    let allMenus: any[] = [];
    let checkedPermissions: any[] = [];
    let roleMenus: number[] = [];

    if (Array.isArray(raw)) {
      role = raw[0] ? formatRole(raw[0]) : null;
      allRoles = Array.isArray(raw[1]) ? raw[1].map(formatRole) : [];
      allMenus = Array.isArray(raw[2]) ? raw[2] : [];
      checkedPermissions = Array.isArray(raw[3]) ? raw[3] : [];
      roleMenus = Array.isArray(raw[4]) ? raw[4].map(Number) : [];
    } else if (raw) {
      const roleData = raw.Role || raw.role || raw;
      role = formatRole(roleData);
      allRoles = Array.isArray(raw.allRoles) ? raw.allRoles.map(formatRole) : [];
      allMenus = Array.isArray(raw.allMenus) ? raw.allMenus : [];
      checkedPermissions = Array.isArray(raw.checked_permissions)
        ? raw.checked_permissions
        : Array.isArray(raw.checkedPermissions)
          ? raw.checkedPermissions
          : [];
      const rawRoleMenus = Array.isArray(raw.role_menus)
        ? raw.role_menus
        : Array.isArray(raw.roleMenus)
          ? raw.roleMenus
          : [];
      roleMenus = rawRoleMenus.map((menuId: unknown) => Number(menuId));
    }

    return { role, allRoles, allMenus, checkedPermissions, roleMenus };
  },

  async create(data: {
    role: string;
    role_level?: string[];
    menu?: number[];
    subMenu?: number[];
    permission?: number[];
    access?: Record<string, string[]>;
  }): Promise<any> {
    return api.post("/roles", data);
  },

  async update(
    id: number | string,
    data: {
      id?: number | string;
      role: string;
      role_level?: string[];
      menu?: number[];
      subMenu?: number[];
      permission?: number[];
      access?: Record<string, string[]>;
    }
  ): Promise<any> {
    return api.post("/roles", { ...data, id });
  },

  async delete(id: number | string): Promise<any> {
    return api.delete(`/roles/${id}`);
  },
};

export default roleService;
