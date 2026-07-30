import { apiClient } from "./api-client";
interface ApiSuccess<T> { success: true; data: T; }
export const brandingService = {
  async update(input: { logoUrl?: string; primaryColor?: string }): Promise<{ logoUrl: string | null; primaryColor: string | null }> {
    const response = await apiClient.patch<ApiSuccess<{ logoUrl: string | null; primaryColor: string | null }>>("/branding", input);
    return response.data.data;
  },
};
