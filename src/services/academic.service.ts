import { apiClient } from "./api-client";
import type {
  CreateSchoolClassInput,
  CreateSectionInput,
  SchoolClass,
  Section,
} from "../types/academic.types";

interface ApiSuccessResponse<T> {
  success: true;
  message?: string;
  data: T;
}

export const academicService = {
  async getClasses(): Promise<SchoolClass[]> {
    const response = await apiClient.get<
      ApiSuccessResponse<{ classes: SchoolClass[] }>
    >("/academic/classes");

    return response.data.data.classes;
  },

  async createClass(input: CreateSchoolClassInput): Promise<SchoolClass> {
    const response = await apiClient.post<
      ApiSuccessResponse<{ schoolClass: SchoolClass }>
    >("/academic/classes", input);

    return response.data.data.schoolClass;
  },

  async getSections(classId: string): Promise<Section[]> {
    const response = await apiClient.get<
      ApiSuccessResponse<{ sections: Section[] }>
    >(`/academic/classes/${classId}/sections`);

    return response.data.data.sections;
  },

  async createSection(
    classId: string,
    input: CreateSectionInput,
  ): Promise<Section> {
    const response = await apiClient.post<
      ApiSuccessResponse<{ section: Section }>
    >(`/academic/classes/${classId}/sections`, input);

    return response.data.data.section;
  },
};
