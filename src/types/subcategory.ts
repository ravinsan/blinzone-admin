export interface SubCategory {
  id: number;
  name: string;
  slug: string;
  parent_id: number;
  parent?: {
    id: number;
    name: string;
    slug?: string;
    image?: string | null;
  } | null;
  image?: string | null;
  description?: string | null;
  order_no?: number | null;
  status: "Active" | "Inactive";
  createdAt: string;
  created_at?: string;
  updated_at?: string;
  raw?: any;
}

export interface SubCategoryFilterParams {
  search?: string;
  parent_id?: string | number;
  status?: string;
  page?: number;
  per_page?: number;
}
