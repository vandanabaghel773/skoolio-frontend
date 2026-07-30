import { apiClient } from "./api-client";

export type AttendanceStatus = "present" | "absent" | "late";
export interface TeacherAssignment { id: string; classId: string; className: string; sectionId: string; sectionName: string; }
export interface AttendanceStudent { id: string; studentCode: string; firstName: string; lastName: string; }
interface ApiSuccessResponse<T> { success: true; data: T; message?: string; }

export const attendanceService = {
  async getMyAssignments(): Promise<TeacherAssignment[]> {
    const response = await apiClient.get<ApiSuccessResponse<{ assignments: TeacherAssignment[] }>>("/teachers/me/assignments");
    return response.data.data.assignments;
  },
  async getRoster(classId: string, sectionId: string): Promise<AttendanceStudent[]> {
    const response = await apiClient.get<ApiSuccessResponse<{ students: AttendanceStudent[] }>>(`/attendance/classes/${classId}/sections/${sectionId}/students`);
    return response.data.data.students;
  },
  async save(classId: string, sectionId: string, attendanceDate: string, records: { studentProfileId: string; status: AttendanceStatus }[]): Promise<void> {
    await apiClient.post(`/attendance/classes/${classId}/sections/${sectionId}`, { attendanceDate, records });
  },
};
