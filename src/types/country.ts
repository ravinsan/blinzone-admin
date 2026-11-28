export interface Country {
  id: number;
  name: string;
  code: string | null;
  status: "Active" | "Inactive";
  createdAt: string;
  created_at?: string;
  updated_at?: string;
  raw?: any;
}

export interface CountryFilterParams {
  search?: string;
  status?: string | number;
  page?: number;
  per_page?: number;
}
