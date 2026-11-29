export interface Slider {
  id: number;
  title: string;
  slider_type: number | string;
  slider_type_label: string;
  image: string;
  image_mobile?: string | null;
  url?: string | null;
  status: "Active" | "Inactive";
  createdAt: string;
  created_at?: string;
  updated_at?: string;
  raw?: any;
}

export interface SliderFilterParams {
  search?: string;
  slider_type?: string | number;
  status?: string;
  page?: number;
  per_page?: number;
}
