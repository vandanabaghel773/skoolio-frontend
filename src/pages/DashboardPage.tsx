import { useState } from "react";
import { useNavigate } from "react-router-dom";

import AcademicSetupPanel from "../components/academic/AcademicSetupPanel";
import TeacherManagementPanel from "../components/teachers/TeacherManagementPanel";
import StudentManagementPanel from "../components/students/StudentManagementPanel";
import ParentManagementPanel from "../components/parents/ParentManagementPanel";
import TeacherAttendancePanel from "../components/attendance/TeacherAttendancePanel";
import TeacherAssessmentPanel from "../components/assessments/TeacherAssessmentPanel";
import StudentPortalPanel from "../components/portal/StudentPortalPanel";
import ParentPortalPanel from "../components/portal/ParentPortalPanel";
import SchoolReportPanel from "../components/reports/SchoolReportPanel";
import AuditLogPanel from "../components/audit/AuditLogPanel";
import BrandingPanel from "../components/branding/BrandingPanel";
import AnnouncementPanel from "../components/announcements/AnnouncementPanel";
import { useAppDispatch, useAppSelector } from "../hooks/redux.hooks";
import PendingSchoolsPanel from "../components/platform/PendingSchoolsPanel";
import { authService } from "../services/auth.service";
import { clearCredentials } from "../store/auth.slice";

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout(): Promise<void> {
    setIsLoggingOut(true);

    try {
      await authService.logout();
    } finally {
      dispatch(clearCredentials());
      navigate("/login", { replace: true });
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <section className="mx-auto max-w-5xl rounded-2xl bg-white p-8 shadow-sm">
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="text-sm font-medium text-indigo-600">
              Skoolio Dashboard
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Welcome, {user?.firstName ?? "User"}
            </h1>

            <p className="mt-3 text-slate-600">
              Signed in as {user?.role ?? "unknown"}.
            </p>
          </div>

          <button
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </section>

      {user?.role === "admin" ? (
        <>
          <PendingSchoolsPanel />
          <AuditLogPanel role="admin" />
        </>
      ) : user?.role === "school_admin" ? (
        <>
          <AcademicSetupPanel />
          <TeacherManagementPanel />
          <StudentManagementPanel />
          <ParentManagementPanel />
          <SchoolReportPanel />
          <AuditLogPanel role="school_admin" />
          <BrandingPanel />
          <AnnouncementPanel canCreate />
        </>
      ) : user?.role === "teacher" ? (
        <>
          <TeacherAttendancePanel />
          <TeacherAssessmentPanel />
          <AnnouncementPanel />
        </>
      ) : user?.role === "student" ? (
        <>
          <StudentPortalPanel />
          <AnnouncementPanel />
        </>
      ) : user?.role === "parent" ? (
        <>
          <ParentPortalPanel />
          <AnnouncementPanel />
        </>
      ) : (
        <section className="mx-auto mt-6 max-w-5xl rounded-2xl bg-white p-8 shadow-sm">
          <p className="text-slate-600">
            Your role-specific dashboard modules will appear here.
          </p>
        </section>
      )}
    </main>
  );
}
