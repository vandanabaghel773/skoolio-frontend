import { apiClient } from "./api-client";
import type { CreateStudentInput, Student } from "../types/student.types";

interface ApiSuccessResponse<T> {
  success: true;
  message?: string;
  data: T;
}

export const studentService = {
  async getStudents(): Promise<Student[]> {
    const response = await apiClient.get<ApiSuccessResponse<{ students: Student[] }>>(
      "/students",
    );
    return response.data.data.students;
  },

  async createStudent(input: CreateStudentInput): Promise<Student> {
    const response = await apiClient.post<ApiSuccessResponse<{ student: Student }>>(
      "/students",
      input,
    );
    return response.data.data.student;
  },
};
