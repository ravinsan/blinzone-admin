export interface ServiceCategory {
  id: number;
  name: string;
  slug?: string;
}

export interface ServiceUnit {
  id: number;
  name: string;
  short_name?: string;
}

export interface Service {
  id: number;
  category_id: number;
  subcategory_id?: number | null;
  unit_id?: number | null;
  name: string;
  slug: string;
  short_description?: string | null;
  description?: string | null;
  price?: number | string | null;
  max_price?: number | string | null;
  image?: string | null;
  experience?: string | null;
  status: "Active" | "Inactive";
  is_verified: boolean;
  createdAt: string;
  created_at?: string;
  updated_at?: string;
  category?: ServiceCategory | null;
  subcategory?: ServiceCategory | null;
  unit?: ServiceUnit | null;
  raw?: any;
}

export interface ServiceFilterParams {
  search?: string;
  category_id?: number | string;
  subcategory_id?: number | string;
  status?: string;
  is_verified?: boolean | string;
  page?: number;
  per_page?: number;
}
