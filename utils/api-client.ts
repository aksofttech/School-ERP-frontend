/**
 * Centralized API client for all HTTP requests
 * Handles authentication, error handling, and request/response interceptors
 * Uses HTTP-Only Cookies for authentication (set by backend on login)
 */

import axios, {
  AxiosInstance,
  AxiosError,
  InternalAxiosRequestConfig,
} from 'axios';
import { API_BASE_URL, API_ENDPOINTS, STORAGE_KEYS } from './constants';
import { ApiResponse } from './types';
import { getFriendlyErrorMessage } from './error-messages';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  _skipAuthRefresh?: boolean;
  _authEpoch?: number;
}

const AUTH_NO_REFRESH_PATHS = [
  API_ENDPOINTS.AUTH.LOGIN,
  API_ENDPOINTS.AUTH.LOGOUT,
  API_ENDPOINTS.AUTH.REGISTER,
  API_ENDPOINTS.AUTH.REFRESH,
  API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
  API_ENDPOINTS.AUTH.RESET_PASSWORD,
  '/auth/verify-otp',
];

function isNoRefreshAuthPath(url?: string): boolean {
  if (!url) return false;
  const pathname = url.split('?')[0];
  return AUTH_NO_REFRESH_PATHS.some(
    (path) => pathname === path || pathname.endsWith(path)
  );
}

class ApiClient {
  private client: AxiosInstance;
  private refreshPromise: Promise<void> | null = null;
  private refreshAbortController: AbortController | null = null;
  private isLoggingOut = false;
  private authEpoch = 0;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      // Critical: send HTTP-Only cookies automatically on every cross-domain request
      withCredentials: true,
    });

    // Tag outbound requests with the current auth generation so pre-logout
    // failures finishing late never refresh or overwrite a newer session.
    this.client.interceptors.request.use((config) => {
      const retryConfig = config as RetryableRequestConfig;
      if (retryConfig._authEpoch === undefined) {
        retryConfig._authEpoch = this.authEpoch;
      }
      return config;
    });

    // Response interceptor - Automatically refreshes expired access cookies on 401
    this.client.interceptors.response.use(
      (response) => {
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('erp:api-online'));
        }
        return response;
      },
      async (error: AxiosError<ApiResponse>) => {
        const originalRequest = error.config as RetryableRequestConfig | undefined;
        const status = error.response?.status;
        const requestEpoch = originalRequest?._authEpoch ?? this.authEpoch;
        const noRefreshPath = isNoRefreshAuthPath(originalRequest?.url);
        const sessionChangedOrLoggingOut =
          this.isLoggingOut || requestEpoch !== this.authEpoch;

        if (
          status === 401 &&
          originalRequest &&
          !originalRequest._retry &&
          !originalRequest._skipAuthRefresh &&
          !noRefreshPath &&
          !sessionChangedOrLoggingOut
        ) {
          originalRequest._retry = true;
          try {
            await this.refreshSession();
            if (this.isLoggingOut || requestEpoch !== this.authEpoch) {
              return Promise.reject(error);
            }
            return this.client(originalRequest);
          } catch (refreshError) {
            if (this.isLoggingOut || requestEpoch !== this.authEpoch) {
              return Promise.reject(error);
            }
            const refreshStatus = (refreshError as AxiosError<ApiResponse>)?.response?.status;
            if (refreshStatus === 401 || refreshStatus === 403) {
              this.handleSessionExpired();
            }
            return Promise.reject(refreshError);
          }
        }

        if (
          status === 401 &&
          !originalRequest?._skipAuthRefresh &&
          !noRefreshPath &&
          !sessionChangedOrLoggingOut
        ) {
          this.handleSessionExpired();
        }

        return Promise.reject(error);
      }
    );
  }

  /**
   * Call before sending /auth/logout so any in-flight refresh is aborted and
   * background 401s cannot re-mint cookies while logging out.
   */
  beginLogout(): void {
    this.authEpoch += 1;
    this.isLoggingOut = true;
    this.refreshAbortController?.abort();
    this.refreshAbortController = null;
    this.refreshPromise = null;
  }

  /**
   * Call after logout settles (or before a fresh login) so future sessions
   * can auto-refresh normally.
   */
  endLogout(): void {
    this.isLoggingOut = false;
    this.refreshAbortController = null;
    this.refreshPromise = null;
  }

  /**
   * Single-flight refresh lock so concurrent 401 responses trigger only one
   * /auth/refresh call (preserving backend refresh token rotation).
   */
  private async refreshSession(): Promise<void> {
    if (!this.refreshPromise) {
      const controller =
        typeof AbortController !== 'undefined' ? new AbortController() : null;
      this.refreshAbortController = controller;
      const currentRefreshPromise = this.client
        .post(
          API_ENDPOINTS.AUTH.REFRESH,
          {},
          {
            _skipAuthRefresh: true,
            ...(controller ? { signal: controller.signal } : {}),
          } as RetryableRequestConfig
        )
        .then(() => undefined)
        .finally(() => {
          if (this.refreshAbortController === controller) {
            this.refreshAbortController = null;
          }
          if (this.refreshPromise === currentRefreshPromise) {
            this.refreshPromise = null;
          }
        });
      this.refreshPromise = currentRefreshPromise;
    }
    return this.refreshPromise;
  }

  private handleSessionExpired(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEYS.USER);
    sessionStorage.removeItem(STORAGE_KEYS.USER);
    const currentPath = window.location.pathname;
    const isAuthOrPublicPage =
      currentPath.startsWith('/auth/') || currentPath.startsWith('/public/');
    if (!isAuthOrPublicPage) {
      window.location.href = '/auth/login';
    }
  }

  /**
   * GET request
   */
  async get<T = any>(url: string, config?: any): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.get<ApiResponse<T>>(url, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * POST request
   */
  async post<T = any>(url: string, data?: any, config?: any): Promise<T> {
    try {
      const response = await this.client.post<T>(url, data, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * PUT request
   */
  async put<T = any>(url: string, data?: any, config?: any): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.put<ApiResponse<T>>(url, data, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * PATCH request
   */
  async patch<T = any>(url: string, data?: any, config?: any): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.patch<ApiResponse<T>>(url, data, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * DELETE request
   */
  async delete<T = any>(url: string, config?: any): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.delete<ApiResponse<T>>(url, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Handle API errors with user-friendly messages
   */
  private handleError(error: any): Error {
    const friendlyMessage = getFriendlyErrorMessage(error);
    const wrapped = new Error(friendlyMessage) as Error & {
      status?: number;
      originalMessage?: string;
      isNetworkError?: boolean;
    };
    if (error?.response?.status) {
      wrapped.status = error.response.status;
    } else {
      wrapped.isNetworkError = true;
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('erp:api-offline'));
      }
    }
    if (error?.response?.data?.message || error?.message) {
      wrapped.originalMessage = String(error?.response?.data?.message || error?.message);
    }
    return wrapped;
  }
}

// Export singleton instance
export const apiClient = new ApiClient();
