export interface Vendor {
  id: number;
  user_id?: number;
  business_name: string;
  owner_name: string;
  phone: string;
  email: string;
  reference_by?: string | null;
  logo?: string | null;
  description?: string | null;
  offers?: string | null;
  total_distance_cover?: string | number | null;
  delivery_free_km?: string | number | null;
  delivery_charge_per_km?: string | number | null;
  delivery_time?: string | null;
  service_area: 1 | 2;
  pin_code?: string | null;
  local_address?: string | null;
  status: "Active" | "Inactive";
  createdAt: string;
  created_at?: string;
  updated_at?: string;
  vendor_categories?: VendorCategoryAssignment[];
  addresses?: VendorAddress[];
  bankDetails?: VendorBankDetail[];
  raw?: any;
}

export interface VendorCategoryAssignment {
  category_id: number;
  subcategory_id: number | null;
  category?: {
    id: number;
    name: string;
    slug?: string;
  } | null;
  subcategory?: {
    id: number;
    name: string;
    slug?: string;
  } | null;
}

export interface VendorFilterParams {
  search?: string;
  status?: string;
  service_area?: string | number;
  user_id?: number | string;
  page?: number;
  per_page?: number;
}

export interface VendorAddress {
  id: number;
  vendor_id: number;
  address_1: string;
  address_2?: string | null;
  sector?: string | null;
  landmark: string;
  country_id: number;
  state_id: number;
  city_id: number;
  pincode?: string | number | null;
  delivery_zone_id?: number | null;
  gst_number?: string | null;
  pan_number: string;
  alternate_phone?: string | null;
  business_email?: string | null;
  website?: string | null;
  description?: string | null;
  latitude?: string | null;
  longitude?: string | null;
  fssai_number?: string | null;
  fssai_expiry_date?: string | null;
  shop_image?: string | null;
  pan_card_image?: string | null;
  aadhaar_front_image?: string | null;
  aadhaar_back_image?: string | null;
  status: "Active" | "Inactive";
  country?: { id: number; name: string };
  state?: { id: number; name: string };
  city?: { id: number; name: string };
  deliveryZone?: { id: number; city_name: string; pincode: string | number };
  vendor?: { id: number; business_name: string; owner_name: string };
  createdAt: string;
  created_at?: string;
  updated_at?: string;
  raw?: any;
}

export interface VendorBankDetail {
  id: number;
  vendor_id: number;
  bank_name: string;
  account_number: string;
  account_holder_name: string;
  ifsc_code: string;
  upi_id?: string | null;
  qr_code_image?: string | null;
  vendor?: { id: number; business_name: string; owner_name: string };
  createdAt: string;
  created_at?: string;
  updated_at?: string;
  raw?: any;
}
