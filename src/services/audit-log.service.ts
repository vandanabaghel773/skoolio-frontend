import { apiClient } from "./api-client";
export interface AuditLog { id: string; schoolId: string | null; actorUserId: string | null; action: string; targetType: string; targetId: string | null; metadata: Record<string, unknown>; createdAt: string; }
interface ApiSuccess<T> { success: true; data: T; }
export const auditLogService = {
  async platform(): Promise<AuditLog[]> { const response = await apiClient.get<ApiSuccess<{ logs: AuditLog[] }>>("/platform/audit-logs"); return response.data.data.logs; },
  async school(): Promise<AuditLog[]> { const response = await apiClient.get<ApiSuccess<{ logs: AuditLog[] }>>("/audit-logs"); return response.data.data.logs; },
};
