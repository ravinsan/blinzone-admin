import { api } from "./apiClient";
import type { ApiResponse, PaginatedData } from "../types/api";
import type { Unit, UnitFilterParams } from "../types/unit";

export type { Unit, UnitFilterParams };
export type UnitItem = Unit;

export const formatUnit = (item: any): Unit => {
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
  }

  return {
    id: Number(item.id),
    name: item.name || "",
    short_name: item.short_name || null,
    slug: item.slug || "",
    description: item.description || null,
    status: isAct ? "Active" : "Inactive",
    sort_order: item.sort_order ? Number(item.sort_order) : 0,
    createdAt: created,
    created_at: item.created_at,
    updated_at: item.updated_at,
    raw: item,
  };
};

export const unitService = {
  /**
   * Fetch all active units (used by Service forms & selectors)
   */
  async getAll(): Promise<Unit[]> {
    const res = await api.get<ApiResponse<any>>("/units");
    const rawList = Array.isArray(res?.data)
      ? res.data
      : Array.isArray(res?.data?.data)
      ? res.data.data
      : [];
    return rawList.map(formatUnit);
  },

  /**
   * Fetch units with client-side searching and pagination
   */
  async getPaginated(params?: UnitFilterParams): Promise<PaginatedData<Unit>> {
    const allUnits = await unitService.getAll();

    let filtered = allUnits;
    if (params?.search && params.search.trim()) {
      const q = params.search.trim().toLowerCase();
      filtered = filtered.filter(
        (u: Unit) =>
          u.name.toLowerCase().includes(q) ||
          (u.short_name && u.short_name.toLowerCase().includes(q)) ||
          (u.slug && u.slug.toLowerCase().includes(q))
      );
    }

    const total = filtered.length;
    const perPage = params?.per_page || 10;
    const currentPage = params?.page || 1;
    const lastPage = Math.max(1, Math.ceil(total / perPage));

    const from = total > 0 ? (currentPage - 1) * perPage + 1 : 0;
    const to = total > 0 ? Math.min(currentPage * perPage, total) : 0;

    const data = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

    return {
      current_page: currentPage,
      data,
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
};

export default unitService;
