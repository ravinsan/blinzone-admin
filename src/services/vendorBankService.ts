import { api } from "./apiClient";
import type { ApiResponse, PaginatedData } from "../types/api";
import type { VendorBankDetail } from "../types/vendor";

const resolveImageUrl = (path?: string | null): string | null => {
  if (!path || typeof path !== "string") return null;
  const trimmed = path.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  const baseUrl = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000")
    .replace(/\/api(\/admin)?\/?$/, "")
    .replace(/\/+$/, "");
  const clean = trimmed.replace(/^\/+/, "").replace(/^storage\//, "");
  return `${baseUrl}/storage/${clean}`;
};

export const formatVendorBankDetail = (item: any): VendorBankDetail => {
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
    vendor_id: Number(item.vendor_id),
    bank_name: item.bank_name || "",
    account_number: item.account_number || "",
    account_holder_name: item.account_holder_name || "",
    ifsc_code: item.ifsc_code || "",
    upi_id: item.upi_id || null,
    qr_code_image: resolveImageUrl(item.qr_code_image),
    vendor: item.vendor || undefined,
    createdAt: created,
    created_at: item.created_at,
    updated_at: item.updated_at,
    raw: item,
  };
};

export const vendorBankService = {
  /**
   * Fetch bank details for a specific vendor
   */
  async getByVendor(
    vendorId: number | string,
    params?: { page?: number; per_page?: number }
  ): Promise<PaginatedData<VendorBankDetail>> {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", String(params.page));
    if (params?.per_page) query.append("per_page", String(params.per_page));

    const endpoint = query.toString()
      ? `/vendor-bank/${vendorId}?${query.toString()}`
      : `/vendor-bank/${vendorId}`;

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
      data: (paginated.data || []).map(formatVendorBankDetail),
    };
  },

  /**
   * Fetch single bank detail by ID and Vendor ID
   */
  async getById(id: number | string, vendorId: number | string): Promise<VendorBankDetail | null> {
    const res = await api.get<ApiResponse<any>>(`/vendor-bank/${id}/${vendorId}`);
    if (res?.data) {
      return formatVendorBankDetail(res.data);
    }
    return null;
  },

  /**
   * Create bank detail (supports FormData)
   */
  async create(vendorId: number | string, data: FormData | object): Promise<any> {
    return api.post(`/vendor-bank/${vendorId}`, data);
  },

  /**
   * Update bank detail (supports FormData)
   */
  async update(id: number | string, vendorId: number | string, data: FormData | object): Promise<any> {
    return api.post(`/vendor-bank/${id}/${vendorId}`, data);
  },

  /**
   * Delete bank detail
   */
  async delete(id: number | string, vendorId: number | string): Promise<any> {
    return api.delete(`/vendor-bank/${id}/${vendorId}`);
  },
};

export default vendorBankService;
