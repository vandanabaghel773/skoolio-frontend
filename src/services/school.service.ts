import { apiClient } from "./api-client";
import type {
  RegisterSchoolInput,
  RegisterSchoolResponse,
} from "../types/school.types";

interface ApiSuccessResponse<T> {
  success: true;
  message?: string;
  data: T;
}

export const schoolService = {
  async register(
    input: RegisterSchoolInput,
  ): Promise<RegisterSchoolResponse> {
    const response = await apiClient.post<
      ApiSuccessResponse<RegisterSchoolResponse>
    >("/schools/register", input);

    return response.data.data;
  },
};