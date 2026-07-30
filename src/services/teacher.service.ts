import { apiClient } from "./api-client";
import type {
  CreateTeacherAssignmentInput,
  CreateTeacherInput,
  Teacher,
  TeacherAssignment,
} from "../types/teacher.types";

interface ApiSuccessResponse<T> {
  success: true;
  message?: string;
  data: T;
}

export const teacherService = {
  async getTeachers(): Promise<Teacher[]> {
    const response = await apiClient.get<
      ApiSuccessResponse<{ teachers: Teacher[] }>
    >("/teachers");

    return response.data.data.teachers;
  },

  async createTeacher(input: CreateTeacherInput): Promise<Teacher> {
    const response = await apiClient.post<
      ApiSuccessResponse<{ teacher: Teacher }>
    >("/teachers", input);

    return response.data.data.teacher;
  },

  async getAssignments(teacherId: string): Promise<TeacherAssignment[]> {
    const response = await apiClient.get<
      ApiSuccessResponse<{ assignments: TeacherAssignment[] }>
    >(`/teachers/${teacherId}/assignments`);

    return response.data.data.assignments;
  },

  async createAssignment(
    teacherId: string,
    input: CreateTeacherAssignmentInput,
  ): Promise<TeacherAssignment> {
    const response = await apiClient.post<
      ApiSuccessResponse<{ assignment: TeacherAssignment }>
    >(`/teachers/${teacherId}/assignments`, input);

    return response.data.data.assignment;
  },
};
