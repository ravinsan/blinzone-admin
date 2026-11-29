export interface Permission {
  id: number;
  name: string;
  url: string;
  menu_id: number;
  sub_menu_id?: number | null;
  guard_name?: string;
  status: "Active" | "Inactive";
  raw_status?: number | string;
  createdAt: string;
  created_at?: string;
  updated_at?: string;
  menu?: {
    id: number;
    name: string;
  } | null;
  subMenu?: {
    id: number;
    name: string;
  } | null;
}

export interface PermissionFilterParams {
  search?: string;
  menu_id?: number | string;
  status?: string;
  page?: number;
  per_page?: number;
}
