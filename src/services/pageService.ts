import { api } from "./apiClient";
import type { ApiResponse } from "@/types/api";
import type { Page } from "@/types/page";

type RawPage = Record<string, unknown>;

const isRecord = (value: unknown): value is RawPage =>
  typeof value === "object" && value !== null;

const unwrapPage = (value: unknown): RawPage | null => {
  let current = value;

  for (let depth = 0; depth < 4; depth += 1) {
    if (Array.isArray(current)) {
      current = current[0];
    }
    if (!isRecord(current)) return null;

    if ("page" in current) {
      current = current.page;
    } else if ("edit" in current) {
      current = current.edit;
    } else if ("data" in current) {
      current = current.data;
    } else {
      return current;
    }
  }

  return null;
};

const resolveImageUrl = (path?: string | null): string | null => {
  if (!path || !path.trim()) return null;
  if (/^https?:\/\//i.test(path)) return path;

  const configuredBase = (
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"
  ).replace(/\/api(\/admin)?\/?$/, "").replace(/\/+$/, "");
  return `${configuredBase}/${path.replace(/^\/+/, "")}`;
};

const formatPage = (item: RawPage): Page => {
  const status = item.status;
  const stringValue = (value: unknown) => typeof value === "string" ? value : "";
  return {
    id: Number(item.id),
    title: stringValue(item.title),
    slug: stringValue(item.slug),
    image: resolveImageUrl(stringValue(item.image) || null),
    description: stringValue(item.description),
    short_description: stringValue(item.short_description),
    long_description: stringValue(item.long_description),
    status:
      status === 1 || status === "1" || status === "Active" || status === true
        ? "Active"
        : "Inactive",
    created_at: typeof item.created_at === "string" ? item.created_at : null,
  };
};

export const pageService = {
  async getAll(): Promise<Page[]> {
    const response = await api.get<ApiResponse<RawPage[]>>("/pages");
    if (!Array.isArray(response?.data)) {
      throw new Error("Invalid pages response.");
    }
    return response.data.map(formatPage);
  },

  async getById(id: number | string): Promise<Page | null> {
    const response = await api.get<ApiResponse<unknown>>(`/pages/${id}`);
    const item = unwrapPage(response);
    if (!item) return null;

    const pageId = Number(item.id);
    if (!Number.isFinite(pageId)) {
      throw new Error("Page details response did not include a valid page ID.");
    }
    if (pageId !== Number(id)) {
      throw new Error("Page details response did not match the requested page.");
    }

    return formatPage(item);
  },

  async create(data: FormData): Promise<unknown> {
    return api.post("/pages", data);
  },

  async update(id: number | string, data: FormData): Promise<unknown> {
    // PHP does not parse multipart PATCH bodies; Laravel honors this method override.
    data.set("_method", "PATCH");
    return api.post(`/pages/${id}`, data);
  },

  async delete(id: number | string): Promise<unknown> {
    return api.delete(`/pages/${id}`);
  },

  async toggleStatus(id: number | string): Promise<unknown> {
    return api.get(`/pages/status/${id}`);
  },
};

export default pageService;
