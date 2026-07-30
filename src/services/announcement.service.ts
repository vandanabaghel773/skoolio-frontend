import { apiClient } from "./api-client";
export interface Announcement { id: string; title: string; message: string; audience: string; createdAt: string; }
interface ApiSuccess<T> { success: true; data: T; }
export const announcementService = {
  async list(): Promise<Announcement[]> { const response = await apiClient.get<ApiSuccess<{ announcements: Announcement[] }>>("/announcements"); return response.data.data.announcements; },
  async create(input: { title: string; message: string; audience: "all" | "teachers" | "students" | "parents" }): Promise<Announcement> { const response = await apiClient.post<ApiSuccess<{ announcement: Announcement }>>("/announcements", input); return response.data.data.announcement; },
};
