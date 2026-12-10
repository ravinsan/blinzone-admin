import { api } from "./apiClient";
import type { ApiResponse } from "@/types/api";
import type {
  Menu,
  MenuFilterParams,
  SidebarMenu,
  SidebarMenuChild,
} from "@/types/menu";

export const formatMenu = (item: any): Menu => {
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
    parent_id: item.parent_id !== null && item.parent_id !== undefined ? Number(item.parent_id) : 0,
    order_id: item.order_id !== null && item.order_id !== undefined ? Number(item.order_id) : 0,
    icon: item.icon || null,
    icon_name: item.icon_name || null,
    status: isAct ? "Active" : "Inactive",
    raw_status: item.status,
    createdAt: created,
    created_at: item.created_at,
    updated_at: item.updated_at,
    parent: item.parent ? { id: Number(item.parent.id), name: item.parent.name } : null,
  };
};

export const menuService = {
  async getAll(params?: MenuFilterParams): Promise<{
    data: Menu[];
    total: number;
    current_page: number;
    last_page: number;
    per_page: number;
  }> {
    const res = await api.get<ApiResponse<any[]>>("/menus");
    let list = (res?.data || []).map(formatMenu);

    if (params?.search && params.search.trim()) {
      const q = params.search.trim().toLowerCase();
      list = list.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.url.toLowerCase().includes(q)
      );
    }

    if (params?.parent_id !== undefined && params?.parent_id !== "All") {
      list = list.filter((m) => String(m.parent_id) === String(params.parent_id));
    }

    if (params?.status && params.status !== "All") {
      list = list.filter((m) => m.status === params.status);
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

  async getParentMenus(): Promise<Menu[]> {
    const res = await api.get<ApiResponse<any[]>>("/menus");
    const list = (res?.data || []).map(formatMenu);
    return list.filter((m) => !m.parent_id || m.parent_id === 0);
  },

  async getSidebarMenus(): Promise<SidebarMenu[]> {
    const res = await api.get<ApiResponse<SidebarMenu[]>>("/sidebar-menus");
    if (!Array.isArray(res?.data)) {
      throw new Error("Invalid sidebar menu response.");
    }

    return res.data.map((menu) => ({
      id: Number(menu.id),
      name: menu.name,
      url: menu.url,
      icon_name: menu.icon_name || null,
      parent_id: Number(menu.parent_id),
      sub_menus: Array.isArray(menu.sub_menus)
        ? menu.sub_menus.map(
            (subMenu): SidebarMenuChild => ({
              id: Number(subMenu.id),
              name: subMenu.name,
              url: subMenu.url,
              icon_name: subMenu.icon_name || null,
            }),
          )
        : [],
    }));
  },

  async getById(id: number | string): Promise<Menu | null> {
    const res = await api.get<ApiResponse<any>>(`/menus/${id}`);
    const menuData = res?.data?.menu || res?.data;
    if (menuData) {
      return formatMenu(menuData);
    }
    return null;
  },

  async create(data: {
    name: string;
    url: string;
    parent_id?: number | string;
    order_id?: number | string;
    icon?: string;
    icon_name?: string;
    status?: string | number;
  }): Promise<any> {
    return api.post("/menus", data);
  },

  async update(
    id: number | string,
    data: {
      name: string;
      url: string;
      parent_id?: number | string;
      order_id?: number | string;
      icon?: string;
      icon_name?: string;
      status?: string | number;
    }
  ): Promise<any> {
    return api.put(`/menus/${id}`, data);
  },

  async delete(id: number | string): Promise<any> {
    return api.delete(`/menus/${id}`);
  },

  async toggleStatus(id: number | string): Promise<any> {
    return api.get(`/menus/status/${id}`);
  },
};

export default menuService;
