import { apiClient } from "./api-client";
export interface AcademicTest { id: string; name: string; subject: string; totalMarks: number; testDate: string; classId: string; sectionId: string; }
interface ApiSuccessResponse<T> { success: true; data: T; }
export const assessmentService = {
  async create(input: { name: string; subject: string; totalMarks: number; testDate: string; classId: string; sectionId: string }): Promise<AcademicTest> { const response = await apiClient.post<ApiSuccessResponse<{ test: AcademicTest }>>("/assessments/tests", input); return response.data.data.test; },
  async list(classId: string, sectionId: string): Promise<AcademicTest[]> { const response = await apiClient.get<ApiSuccessResponse<{ tests: AcademicTest[] }>>(`/assessments/tests/classes/${classId}/sections/${sectionId}`); return response.data.data.tests; },
  async saveMarks(testId: string, records: { studentProfileId: string; marksObtained: number }[]): Promise<void> { await apiClient.put(`/assessments/tests/${testId}/marks`, { records }); },
};
