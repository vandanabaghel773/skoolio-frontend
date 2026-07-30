import { apiClient } from "./api-client";
export interface PortalOverview { student: { id: string; firstName: string; lastName: string; studentCode: string }; attendance: { date: string; status: string }[]; marks: { testName: string; subject: string; testDate: string; totalMarks: number; marksObtained: number }[]; }
export interface ParentChild { id: string; firstName: string; lastName: string; studentCode: string; }
interface ApiSuccess<T> { success: true; data: T; }
export const portalService = {
  async studentOverview(): Promise<PortalOverview> { const response = await apiClient.get<ApiSuccess<PortalOverview>>("/portal/student/overview"); return response.data.data; },
  async children(): Promise<ParentChild[]> { const response = await apiClient.get<ApiSuccess<{ children: ParentChild[] }>>("/portal/parent/children"); return response.data.data.children; },
  async childOverview(id: string): Promise<PortalOverview> { const response = await apiClient.get<ApiSuccess<PortalOverview>>(`/portal/parent/children/${id}/overview`); return response.data.data; },
};
