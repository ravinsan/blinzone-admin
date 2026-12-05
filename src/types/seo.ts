export type SeoPageType = 0 | 1 | 2;

export interface SeoPageDetails {
  id: number;
  title?: string;
  name?: string;
  slug?: string | null;
}

export interface SeoPage {
  id: number;
  page_id: number;
  page_type: SeoPageType;
  meta_title: string | null;
  meta_keyword: string | null;
  meta_description: string | null;
  page_details?: SeoPageDetails | null;
  created_at?: string;
  updated_at?: string;
  createdAt?: string;
}

export interface SeoPageFilterParams {
  search_term?: string;
  page?: number;
  per_page?: number;
}

export interface CreateSeoPagePayload {
  page_id: number | string;
  page_type: SeoPageType;
  meta_title: string;
  meta_keyword: string;
  meta_description: string;
}

export interface UpdateSeoPagePayload {
  meta_title: string;
  meta_keyword: string;
  meta_description: string;
}
