export interface City {
  id: number;
  state_id: number;
  name: string;
  status: "Active" | "Inactive";
  createdAt: string;
  created_at?: string;
  updated_at?: string;
  raw?: any;
}

export interface CityFormData {
  state_id: string | number;
  name: string;
  status: "Active" | "Inactive";
}

export interface CityFilterParams {
  state_id?: number | string;
  country_id?: number | string;
  search?: string;
  status?: string;
  page?: number;
  per_page?: number;
}
