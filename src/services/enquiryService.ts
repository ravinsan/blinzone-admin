import { api } from "./apiClient";
import type { ApiResponse, PaginatedData } from "@/types/api";
import type { Enquiry, EnquiryFilterParams } from "@/types/enquiry";

export const formatEnquiry = (item: any): Enquiry => {
  let created = "-";
  if (item.created_at) {
    try {
      created = new Date(item.created_at).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      created = item.created_at;
    }
  } else if (item.createdAt) {
    created = item.createdAt;
  }

  return {
    id: Number(item.id),
    service_id: item.service_id ? Number(item.service_id) : null,
    name: item.name || "",
    phone: item.phone || "",
    email: item.email || "",
    description: item.description || null,
    work_type: item.work_type || null,
    budget_min: item.budget_min ?? null,
    budget_max: item.budget_max ?? null,
    area: item.area || null,
    unit_id: item.unit_id ? Number(item.unit_id) : null,
    address: item.address || "",
    city: item.city || "",
    state: item.state || "",
    pincode: item.pincode || "",
    preferred_date: item.preferred_date || null,
    status: String(item.status ?? "0"),
    createdAt: created,
    created_at: item.created_at,
    updated_at: item.updated_at,
    service: item.service || null,
    unit: item.unit || null,
    raw: item,
  };
};

export const enquiryService = {
  /**
   * Fetch paginated enquiries
   */
  async getAll(params?: EnquiryFilterParams): Promise<PaginatedData<Enquiry>> {
    const query = new URLSearchParams();
    if (params?.search && params.search.trim()) {
      query.append("search", params.search.trim());
    }
    if (params?.status && params.status !== "All") {
      query.append("status", params.status);
    }
    if (params?.page) {
      query.append("page", String(params.page));
    }
    if (params?.per_page) {
      query.append("per_page", String(params.per_page));
    }

    const endpoint = query.toString() ? `/enquiries?${query.toString()}` : "/enquiries";
    const res = await api.get<ApiResponse<PaginatedData<any>>>(endpoint);

    const paginated = res?.data || {
      current_page: 1,
      data: [],
      from: 0,
      last_page: 1,
      per_page: 10,
      to: 0,
      total: 0,
      first_page_url: "",
      last_page_url: "",
      links: [],
      next_page_url: null,
      path: "",
      prev_page_url: null,
    };

    return {
      ...paginated,
      data: (paginated.data || []).map(formatEnquiry),
    };
  },

  /**
   * Fetch single enquiry by ID
   */
  async getById(id: number | string): Promise<Enquiry | null> {
    const res = await api.get<ApiResponse<any>>(`/enquiries/${id}`);
    if (res?.data) {
      return formatEnquiry(res.data);
    }
    return null;
  },

  /**
   * Create enquiry
   */
  async create(data: any): Promise<any> {
    return api.post("/enquiries", data);
  },

  /**
   * Update enquiry
   */
  async update(id: number | string, data: any): Promise<any> {
    return api.post(`/enquiries/${id}`, data);
  },

  /**
   * Change enquiry status
   */
  async updateStatus(id: number | string, status: number | string): Promise<any> {
    return api.get(`/enquiries/status/${id}/${status}`);
  },

  /**
   * Delete enquiry
   */
  async delete(id: number | string): Promise<any> {
    return api.delete(`/enquiries/${id}`);
  },
};

export default enquiryService;
