import { apiClient } from "./api-client";
export interface AttendanceRow { studentProfileId: string; studentCode: string; name: string; totalDays: number; presentDays: number; absentDays: number; attendancePercentage: number; }
export interface MarkRow { studentProfileId: string; studentCode: string; name: string; tests: { testName: string; subject: string; testDate: string; marksObtained: number; totalMarks: number }[]; }
interface ApiSuccess<T> { success: true; data: T; }
export const reportService = {
  async attendance(classId: string, sectionId: string): Promise<AttendanceRow[]> { const response = await apiClient.get<ApiSuccess<{ students: AttendanceRow[] }>>(`/reports/attendance/classes/${classId}/sections/${sectionId}`); return response.data.data.students; },
  async marks(classId: string, sectionId: string): Promise<MarkRow[]> { const response = await apiClient.get<ApiSuccess<{ students: MarkRow[] }>>(`/reports/marks/classes/${classId}/sections/${sectionId}`); return response.data.data.students; },
};
