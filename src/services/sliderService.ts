import { api } from "./apiClient";
import type { ApiResponse, PaginatedData } from "../types/api";
import type { Slider, SliderFilterParams } from "../types/slider";

const resolveImageUrl = (path?: string | null): string => {
  if (!path || typeof path !== "string") return "";
  const trimmed = path.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  const baseUrl = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000")
    .replace(/\/api(\/admin)?\/?$/, "")
    .replace(/\/+$/, "");
  const clean = trimmed.replace(/^\/+/, "").replace(/^storage\//, "");
  return `${baseUrl}/storage/${clean}`;
};

export const getSliderTypeLabel = (type: number | string): string => {
  const str = String(type);
  switch (str) {
    case "1":
      return "Top Slider";
    case "2":
      return "Middle Slider";
    case "3":
      return "Bottom Slider";
    default:
      return `Type ${type}`;
  }
};

export const formatSlider = (item: any): Slider => {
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
    title: item.title || "",
    slider_type: item.slider_type,
    slider_type_label: getSliderTypeLabel(item.slider_type),
    image: resolveImageUrl(item.image),
    image_mobile: item.image_mobile ? resolveImageUrl(item.image_mobile) : null,
    url: item.url || null,
    status: isAct ? "Active" : "Inactive",
    createdAt: created,
    created_at: item.created_at,
    updated_at: item.updated_at,
    raw: item,
  };
};

export const sliderService = {
  /**
   * Fetch sliders with client-side or server-side filtering & pagination
   */
  async getAll(params?: SliderFilterParams): Promise<PaginatedData<Slider>> {
    const res = await api.get<ApiResponse<any>>("/sliders");
    const rawList = Array.isArray(res?.data)
      ? res.data
      : Array.isArray(res?.data?.data)
      ? res.data.data
      : [];

    let formatted: Slider[] = rawList.map(formatSlider);

    // Filter by search
    if (params?.search && params.search.trim()) {
      const q = params.search.trim().toLowerCase();
      formatted = formatted.filter((s: Slider) => s.title.toLowerCase().includes(q));
    }

    // Filter by slider_type
    if (params?.slider_type && params.slider_type !== "All") {
      const targetType = String(params.slider_type);
      formatted = formatted.filter((s: Slider) => String(s.slider_type) === targetType);
    }

    // Filter by status
    if (params?.status && params.status !== "All") {
      formatted = formatted.filter((s: Slider) => s.status === params.status);
    }

    const total = formatted.length;
    const perPage = params?.per_page || 10;
    const currentPage = params?.page || 1;
    const lastPage = Math.max(1, Math.ceil(total / perPage));

    const from = total > 0 ? (currentPage - 1) * perPage + 1 : 0;
    const to = total > 0 ? Math.min(currentPage * perPage, total) : 0;

    const paginatedData = formatted.slice((currentPage - 1) * perPage, currentPage * perPage);

    return {
      current_page: currentPage,
      data: paginatedData,
      from,
      last_page: lastPage,
      per_page: perPage,
      to,
      total,
      first_page_url: "",
      last_page_url: "",
      links: [],
      next_page_url: null,
      path: "",
      prev_page_url: null,
    };
  },

  /**
   * Fetch single slider by ID
   */
  async getById(id: number | string): Promise<Slider | null> {
    const res = await api.get<ApiResponse<any>>(`/sliders/${id}`);
    if (res?.data) {
      return formatSlider(res.data);
    }
    return null;
  },

  /**
   * Create new slider (requires FormData for image file)
   */
  async create(data: FormData | object): Promise<any> {
    return api.post("/sliders", data);
  },

  /**
   * Update slider (POST /sliders/{id})
   */
  async update(id: number | string, data: FormData | object): Promise<any> {
    return api.post(`/sliders/${id}`, data);
  },

  /**
   * Delete slider
   */
  async delete(id: number | string): Promise<any> {
    return api.delete(`/sliders/${id}`);
  },

  /**
   * Toggle slider status (GET /sliders/{id}/status)
   */
  async toggleStatus(id: number | string): Promise<any> {
    return api.get(`/sliders/${id}/status`);
  },
};

export default sliderService;
