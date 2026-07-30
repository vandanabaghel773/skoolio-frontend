import { apiClient } from "./api-client";
import type {
  PendingSchool,
  SchoolDecision,
} from "../types/platform.types";

interface ApiSuccessResponse<T> {
  success: true;
  message?: string;
  data: T;
}

export const platformService = {
  async getPendingSchools(): Promise<PendingSchool[]> {
    const response = await apiClient.get<
      ApiSuccessResponse<{ schools: PendingSchool[] }>
    >("/platform/schools/pending");

    return response.data.data.schools;
  },

  async approveSchool(schoolId: string): Promise<SchoolDecision> {
    const response = await apiClient.patch<
      ApiSuccessResponse<{ school: SchoolDecision }>
    >(`/platform/schools/${schoolId}/approve`);

    return response.data.data.school;
  },

  async rejectSchool(schoolId: string): Promise<SchoolDecision> {
    const response = await apiClient.patch<
      ApiSuccessResponse<{ school: SchoolDecision }>
    >(`/platform/schools/${schoolId}/reject`);

    return response.data.data.school;
  },
};
