export interface Unit {
  id: number;
  name: string;
  short_name?: string | null;
  slug?: string;
  description?: string | null;
  status: "Active" | "Inactive";
  sort_order?: number;
  createdAt?: string;
  created_at?: string;
  updated_at?: string;
  raw?: any;
}

export type UnitItem = Unit;

export interface UnitFilterParams {
  search?: string;
  page?: number;
  per_page?: number;
}
