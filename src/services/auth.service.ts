import { apiClient } from "./api-client";
import type {
  AuthUser,
  LoginCredentials,
  LoginResponse,
} from "../types/auth.types";

interface ApiSuccessResponse<T> {
  success: true;
  message?: string;
  data: T;
}

export const authService = {
  async login(
    credentials: LoginCredentials,
  ): Promise<LoginResponse> {
    const response = await apiClient.post<
      ApiSuccessResponse<LoginResponse>
    >("/auth/login", credentials);

    return response.data.data;
  },

  async refresh(): Promise<{ accessToken: string }> {
    const response = await apiClient.post<
      ApiSuccessResponse<{ accessToken: string }>
    >("/auth/refresh");

    return response.data.data;
  },

  async getCurrentUser(): Promise<AuthUser> {
    const response = await apiClient.get<
      ApiSuccessResponse<{ user: AuthUser }>
    >("/auth/me");

    return response.data.data.user;
  },

  async logout(): Promise<void> {
    await apiClient.post("/auth/logout");
  },
};