export interface CategoryParent {
  id: number;
  name: string;
  slug: string;
  image: string | null;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  parent_id: number | null;
  image: string | null;
  description: string | null;
  order_no?: number | null;
  status: number | boolean;
  created_at: string;
  updated_at: string;
  parent?: CategoryParent | null;
  subcategory?: Category[];
}

export interface CategoryFilterParams {
  search?: string;
  status?: string | number;
  parent_id?: number | string;
  page?: number;
  per_page?: number;
}
