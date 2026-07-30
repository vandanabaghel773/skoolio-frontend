import axios from "axios";
import { useEffect, useState } from "react";
import { attendanceService, type AttendanceStatus, type AttendanceStudent, type TeacherAssignment } from "../../services/attendance.service";

const today = new Date().toISOString().slice(0, 10);
function message(error: unknown, fallback: string): string { return axios.isAxiosError(error) ? error.response?.data?.error?.message ?? fallback : fallback; }

export default function TeacherAttendancePanel() {
  const [assignments, setAssignments] = useState<TeacherAssignment[]>([]);
  const [assignmentId, setAssignmentId] = useState("");
  const [students, setStudents] = useState<AttendanceStudent[]>([]);
  const [statuses, setStatuses] = useState<Record<string, AttendanceStatus>>({});
  const [attendanceDate, setAttendanceDate] = useState(today);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const selected = assignments.find((assignment) => assignment.id === assignmentId);

  useEffect(() => { async function load(): Promise<void> { try { setAssignments(await attendanceService.getMyAssignments()); } catch (requestError) { setError(message(requestError, "Unable to load your assignments.")); } finally { setIsLoading(false); } } void load(); }, []);
  useEffect(() => {
    if (!selected) return;
    const assignment = selected;
    async function roster(): Promise<void> { setError(null); try { const result = await attendanceService.getRoster(assignment.classId, assignment.sectionId); setStudents(result); setStatuses(Object.fromEntries(result.map((student) => [student.id, "present"]))); } catch (requestError) { setError(message(requestError, "Unable to load the class roster.")); } }
    void roster();
  }, [selected]);

  async function save(): Promise<void> {
    if (!selected || students.length === 0) return;
    setError(null); setSuccess(null); setIsSaving(true);
    try { await attendanceService.save(selected.classId, selected.sectionId, attendanceDate, students.map((student) => ({ studentProfileId: student.id, status: statuses[student.id] ?? "present" }))); setSuccess("Attendance saved successfully."); }
    catch (requestError) { setError(message(requestError, "Unable to save attendance.")); }
    finally { setIsSaving(false); }
  }

  return <section className="mx-auto mt-6 max-w-5xl rounded-2xl bg-white p-6 shadow-sm sm:p-8">
    <h2 className="text-xl font-bold text-slate-900">Mark attendance</h2><p className="mt-1 text-sm text-slate-600">Choose one of your assigned sections and record daily attendance.</p>
    {error && <p className="mt-5 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}{success && <p className="mt-5 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</p>}
    {isLoading ? <p className="mt-5 text-sm text-slate-600">Loading assignments...</p> : assignments.length === 0 ? <p className="mt-5 rounded-lg bg-slate-50 px-4 py-5 text-sm text-slate-600">You do not have any class assignments yet.</p> : <>
      <div className="mt-5 grid gap-3 sm:grid-cols-2"><select className={inputStyle} onChange={(event) => { setStudents([]); setAssignmentId(event.target.value); }} value={assignmentId}><option value="">Select assigned class and section</option>{assignments.map((assignment) => <option key={assignment.id} value={assignment.id}>{assignment.className} — Section {assignment.sectionName}</option>)}</select><input className={inputStyle} max={today} onChange={(event) => setAttendanceDate(event.target.value)} type="date" value={attendanceDate} /></div>
      {selected && <>{students.length === 0 ? <p className="mt-5 rounded-lg bg-slate-50 px-4 py-5 text-sm text-slate-600">No enrolled students were found for this section.</p> : <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[600px] text-left text-sm"><thead className="border-b border-slate-200 text-slate-500"><tr><th className="px-3 py-3">Student</th><th className="px-3 py-3">Student code</th><th className="px-3 py-3">Status</th></tr></thead><tbody className="divide-y divide-slate-100">{students.map((student) => <tr key={student.id}><td className="px-3 py-3 font-semibold text-slate-900">{student.firstName} {student.lastName}</td><td className="px-3 py-3 text-slate-600">{student.studentCode}</td><td className="px-3 py-3"><select className="rounded-lg border border-slate-300 px-3 py-2" onChange={(event) => setStatuses((current) => ({ ...current, [student.id]: event.target.value as AttendanceStatus }))} value={statuses[student.id] ?? "present"}><option value="present">Present</option><option value="absent">Absent</option><option value="late">Late</option></select></td></tr>)}</tbody></table></div>}<button className="mt-5 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-400" disabled={isSaving || students.length === 0} onClick={() => void save()} type="button">{isSaving ? "Saving..." : "Save attendance"}</button></>}</>
    }</section>;
}
const inputStyle = "w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";
