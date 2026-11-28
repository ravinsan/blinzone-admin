export interface AdminAccount {
  id: number;
  name: string;
  email: string;
  mobile?: string | null;
  role_id: number;
  reporting_head_id?: number | null;
  profile_picture?: string | null;
  status: "Active" | "Inactive";
  raw_status?: number | string;
  createdAt: string;
  created_at?: string;
  updated_at?: string;
  role?: {
    id: number;
    name: string;
  } | null;
}

export interface AdminAccountFilterParams {
  search?: string;
  role_id?: number | string;
  status?: string;
  page?: number;
  per_page?: number;
}
