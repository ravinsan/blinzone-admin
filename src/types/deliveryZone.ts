export interface DeliveryZone {
  id: number;
  city_name: string;
  pincode: number | string;
  createdAt: string;
  created_at?: string;
  updated_at?: string;
  raw?: any;
}

export interface DeliveryZoneFormData {
  city_name: string;
  pincode: string | number;
}

export interface DeliveryZoneFilterParams {
  search?: string;
  page?: number;
  per_page?: number;
}
