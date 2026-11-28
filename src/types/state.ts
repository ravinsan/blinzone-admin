export interface State {
  id: number;
  country_id: number;
  name: string;
  code?: string | null;
  status: "Active" | "Inactive";
  createdAt: string;
  created_at?: string;
  updated_at?: string;
  raw?: any;
}

export interface StateFormData {
  country_id: number | string;
  name: string;
  code?: string | null;
  status: "Active" | "Inactive";
}
