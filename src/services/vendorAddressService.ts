import { api } from "./apiClient";
import type { ApiResponse, PaginatedData } from "@/types/api";
import type { VendorAddress } from "@/types/vendor";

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

export const formatVendorAddress = (item: any): VendorAddress => {
  const isAct =
    item.status === 1 ||
    item.status === "1" ||
    item.status === "Active" ||
    item.status === true;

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
    address_1: item.address_1 || "",
    address_2: item.address_2 || null,
    sector: item.sector || null,
    landmark: item.landmark || "",
    country_id: Number(item.country_id),
    state_id: Number(item.state_id),
    city_id: Number(item.city_id),
    pincode: item.pincode ?? null,
    delivery_zone_id:
      item.delivery_zone_id === null || item.delivery_zone_id === undefined
        ? null
        : Number(item.delivery_zone_id),
    gst_number: item.gst_number || null,
    pan_number: item.pan_number || "",
    alternate_phone: item.alternate_phone || null,
    business_email: item.business_email || null,
    website: item.website || null,
    description: item.description || null,
    latitude: item.latitude || null,
    longitude: item.longitude || null,
    fssai_number: item.fssai_number || null,
    fssai_expiry_date: item.fssai_expiry_date || null,
    shop_image: resolveImageUrl(item.shop_image),
    pan_card_image: resolveImageUrl(item.pan_card_image),
    aadhaar_front_image: resolveImageUrl(item.aadhaar_front_image),
    aadhaar_back_image: resolveImageUrl(item.aadhaar_back_image),
    status: isAct ? "Active" : "Inactive",
    country: item.country || undefined,
    state: item.state || undefined,
    city: item.city || undefined,
    deliveryZone: item.deliveryZone || item.delivery_zone || undefined,
    vendor: item.vendor || undefined,
    createdAt: created,
    created_at: item.created_at,
    updated_at: item.updated_at,
    raw: item,
  };
};

export const vendorAddressService = {
  /**
   * Fetch addresses for a specific vendor
   */
  async getByVendor(
    vendorId: number | string,
    params?: { search?: string; status?: string; page?: number; per_page?: number }
  ): Promise<PaginatedData<VendorAddress>> {
    const query = new URLSearchParams();
    if (params?.search && params.search.trim()) query.append("search", params.search.trim());
    if (params?.status && params.status !== "All") {
      query.append("status", params.status === "Active" ? "1" : "0");
    }
    if (params?.page) query.append("page", String(params.page));
    if (params?.per_page) query.append("per_page", String(params.per_page));

    const endpoint = query.toString()
      ? `/vendor-addresses/${vendorId}?${query.toString()}`
      : `/vendor-addresses/${vendorId}`;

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
      data: (paginated.data || []).map(formatVendorAddress),
    };
  },

  /**
   * Fetch single address by ID and Vendor ID
   */
  async getById(id: number | string, vendorId: number | string): Promise<VendorAddress | null> {
    const res = await api.get<ApiResponse<any>>(`/vendor-addresses/${id}/${vendorId}`);
    if (res?.data) {
      return formatVendorAddress(res.data);
    }
    return null;
  },

  /**
   * Create vendor address (supports FormData)
   */
  async create(vendorId: number | string, data: FormData | object): Promise<any> {
    return api.post(`/vendor-addresses/${vendorId}`, data);
  },

  /**
   * Update vendor address (supports FormData)
   */
  async update(id: number | string, vendorId: number | string, data: FormData | object): Promise<any> {
    return api.post(`/vendor-addresses/${id}/${vendorId}`, data);
  },

  /**
   * Delete vendor address
   */
  async delete(id: number | string, vendorId: number | string): Promise<any> {
    return api.delete(`/vendor-addresses/${id}/${vendorId}`);
  },
};

export default vendorAddressService;
