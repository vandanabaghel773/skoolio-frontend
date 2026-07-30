import { apiClient } from "./api-client";
import type {
  CreateParentInput,
  Parent,
  ParentStudentLink,
} from "../types/parent.types";

interface ApiSuccessResponse<T> {
  success: true;
  message?: string;
  data: T;
}

export const parentService = {
  async getParents(): Promise<Parent[]> {
    const response = await apiClient.get<
      ApiSuccessResponse<{ parents: Parent[] }>
    >("/parents");

    return response.data.data.parents;
  },

  async createParent(input: CreateParentInput): Promise<Parent> {
    const response = await apiClient.post<
      ApiSuccessResponse<{ parent: Parent }>
    >("/parents", input);

    return response.data.data.parent;
  },

  async linkStudent(
    parentId: string,
    studentProfileId: string,
  ): Promise<ParentStudentLink> {
    const response = await apiClient.post<
      ApiSuccessResponse<{ link: ParentStudentLink }>
    >(`/parents/${parentId}/students`, { studentProfileId });

    return response.data.data.link;
  },
};
