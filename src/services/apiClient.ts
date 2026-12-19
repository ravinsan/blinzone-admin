import axios, {
  type AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";

// Normalize baseURL so it always has the fixed /api/admin prefix
const getBaseUrl = (): string => {
  const envUrl = import.meta.env.VITE_API_BASE_URL?.trim();
  if (envUrl) {
    const sanitized = envUrl.replace(/\/+$/, "");
    if (sanitized.endsWith("/api/admin")) {
      return sanitized;
    }
    if (sanitized.endsWith("/api")) {
      return `${sanitized}/admin`;
    }
    return `${sanitized}/api/admin`;
  }
  return "http://localhost:8000/api/admin";
};

export const API_BASE_URL = getBaseUrl();

const TOKEN_KEY = "admin_token";
const USER_KEY = "admin_user";

export function clearAuthStorage(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// Create Axios Instance
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    Accept: "application/json",
  },
});

// Request Interceptor: Auto inject token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem(TOKEN_KEY);

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // If payload is FormData, let browser set Content-Type with boundary
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);

export interface ApiError {
  message: string;
  status?: number;
  errors?: Record<string, string[]>;
  raw?: any;
  response?: AxiosResponse;
}

/**
 * Extracts a server error message and flattened field validation map from an ApiError or AxiosError.
 */
export function parseApiError(
  error: unknown,
  fallback = "An unexpected error occurred.",
): { message: string; fieldErrors: Record<string, string> } {
  const err = error as any;
  const rawErrors = err?.errors ?? err?.response?.data?.errors;
  const fieldErrors: Record<string, string> = {};

  if (rawErrors && typeof rawErrors === "object") {
    Object.keys(rawErrors).forEach((key) => {
      const val = rawErrors[key];
      const msg = Array.isArray(val) ? val[0] : val;
      if (typeof msg === "string" && msg.trim()) {
        fieldErrors[key] = msg;
      }
    });
  }

  const firstFieldError = Object.values(fieldErrors)[0];
  const message =
    err?.message ||
    err?.response?.data?.message ||
    firstFieldError ||
    fallback;

  return { message, fieldErrors };
}

// Response Interceptor: Uniform error handling & 401 redirect
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error: AxiosError<any>) => {
    const status = error.response?.status;
    const responseData = error.response?.data;

    let message =
      responseData?.message || error.message || "An unexpected error occurred.";

    if (responseData?.errors && typeof responseData.errors === "object") {
      const firstKey = Object.keys(responseData.errors)[0];
      if (firstKey && Array.isArray(responseData.errors[firstKey])) {
        message = responseData.errors[firstKey][0] || message;
      }
    }

    // Handle 401 Unauthorized
    if (status === 401) {
      clearAuthStorage();

      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    const customError: ApiError = {
      message,
      status,
      errors: responseData?.errors,
      raw: responseData,
      response: error.response,
    };

    return Promise.reject(customError);
  },
);

// Generic reusable HTTP helper methods
export const api = {
  get: <T = any>(url: string, config?: AxiosRequestConfig) =>
    apiClient.get<T>(url, config).then((res) => res.data),

  post: <T = any>(url: string, data?: any, config?: AxiosRequestConfig) =>
    apiClient.post<T>(url, data, config).then((res) => res.data),

  put: <T = any>(url: string, data?: any, config?: AxiosRequestConfig) =>
    apiClient.put<T>(url, data, config).then((res) => res.data),

  patch: <T = any>(url: string, data?: any, config?: AxiosRequestConfig) =>
    apiClient.patch<T>(url, data, config).then((res) => res.data),

  delete: <T = any>(url: string, config?: AxiosRequestConfig) =>
    apiClient.delete<T>(url, config).then((res) => res.data),
};

export default apiClient;
