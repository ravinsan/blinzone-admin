export interface EnquiryServiceItem {
  id: number;
  name: string;
}

export interface EnquiryUnitItem {
  id: number;
  name: string;
}

export interface Enquiry {
  id: number;
  service_id?: number | null;
  name: string;
  phone: string;
  email: string;
  description?: string | null;
  work_type?: string | null;
  budget_min?: number | string | null;
  budget_max?: number | string | null;
  area?: string | null;
  unit_id?: number | null;
  address: string;
  city: string;
  state: string;
  pincode: string;
  preferred_date?: string | null;
  status: string;
  createdAt: string;
  created_at?: string;
  updated_at?: string;
  service?: EnquiryServiceItem | null;
  unit?: EnquiryUnitItem | null;
  raw?: any;
}

export interface EnquiryFormData {
  service_id?: string | number | null;
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  preferred_date?: string;
  description?: string;
  work_type?: string;
  budget_min?: string | number;
  budget_max?: string | number;
  area?: string;
  unit_id?: string | number | null;
  status?: string;
}

export interface EnquiryFilterParams {
  search?: string;
  status?: string;
  page?: number;
  per_page?: number;
}
