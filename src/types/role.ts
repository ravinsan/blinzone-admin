export interface Role {
  id: number;
  name: string;
  guard_name: string;
  role_level?: string | null;
  status: "Active" | "Inactive";
  raw_status?: number | string;
  createdAt: string;
  created_at?: string;
  updated_at?: string;
}

export interface RoleFilterParams {
  search?: string;
  status?: string;
  page?: number;
  per_page?: number;
}
