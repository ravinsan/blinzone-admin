export interface Menu {
  id: number;
  name: string;
  url: string;
  parent_id: number;
  order_id: number;
  icon?: string | null;
  icon_name?: string | null;
  status: "Active" | "Inactive";
  raw_status?: number | string;
  createdAt: string;
  created_at?: string;
  updated_at?: string;
  parent?: {
    id: number;
    name: string;
  } | null;
}

export interface MenuFilterParams {
  search?: string;
  parent_id?: number | string;
  status?: string;
  page?: number;
  per_page?: number;
}

export interface SidebarMenuChild {
  id: number;
  name: string;
  url: string;
  icon_name: string | null;
}

export interface SidebarMenu extends SidebarMenuChild {
  parent_id: number;
  sub_menus: SidebarMenuChild[];
}
