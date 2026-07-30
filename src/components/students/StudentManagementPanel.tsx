import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { academicService } from "../../services/academic.service";
import { studentService } from "../../services/student.service";
import type { SchoolClass, Section } from "../../types/academic.types";
import type { CreateStudentInput, Student } from "../../types/student.types";

const studentSchema = z.object({
  firstName: z.string().trim().min(2, "First name is required."),
  lastName: z.string().trim().min(2, "Last name is required."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters.").regex(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Include uppercase, lowercase, and a number."),
  studentCode: z.string().trim().min(2, "Student code is required.").max(50).regex(/^[a-zA-Z0-9-]+$/, "Use letters, numbers, and hyphens only."),
  classId: z.string().uuid("Select a class."),
  sectionId: z.string().uuid("Select a section."),
});

function apiMessage(error: unknown, fallback: string): string {
  return axios.isAxiosError(error)
    ? error.response?.data?.error?.message ?? fallback
    : fallback;
}

export default function StudentManagementPanel() {
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const form = useForm<CreateStudentInput>({ resolver: zodResolver(studentSchema) });

  useEffect(() => {
    async function loadData(): Promise<void> {
      try {
        const [schoolStudents, schoolClasses] = await Promise.all([
          studentService.getStudents(),
          academicService.getClasses(),
        ]);
        setStudents(schoolStudents);
        setClasses(schoolClasses);
      } catch (error) {
        setApiError(apiMessage(error, "Unable to load students."));
      } finally {
        setIsLoading(false);
      }
    }
    void loadData();
  }, []);

  useEffect(() => {
    if (!selectedClassId) return;
    async function loadSections(): Promise<void> {
      try {
        setSections(await academicService.getSections(selectedClassId));
      } catch (error) {
        setApiError(apiMessage(error, "Unable to load sections."));
      }
    }
    void loadSections();
  }, [selectedClassId]);

  function chooseClass(classId: string): void {
    setSections([]);
    form.setValue("classId", classId, { shouldValidate: true });
    form.setValue("sectionId", "", { shouldValidate: false });
    setSelectedClassId(classId);
  }

  async function submit(input: CreateStudentInput): Promise<void> {
    setApiError(null);
    try {
      const student = await studentService.createStudent({
        ...input,
        studentCode: input.studentCode.toUpperCase(),
      });
      setStudents((current) => [...current, student]);
      form.reset();
      setSections([]);
      setSelectedClassId("");
    } catch (error) {
      setApiError(apiMessage(error, "Unable to create student."));
    }
  }

  return (
    <section className="mx-auto mt-6 max-w-5xl rounded-2xl bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-bold text-slate-900">Students</h2>
      <p className="mt-1 text-sm text-slate-600">Create student accounts and enrol them in a class and section.</p>
      {apiError && <p className="mt-5 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{apiError}</p>}

      <form className="mt-6 grid gap-4 md:grid-cols-2" noValidate onSubmit={form.handleSubmit(submit)}>
        <Field error={form.formState.errors.firstName?.message} label="First name"><input className={inputStyle} {...form.register("firstName")} /></Field>
        <Field error={form.formState.errors.lastName?.message} label="Last name"><input className={inputStyle} {...form.register("lastName")} /></Field>
        <Field error={form.formState.errors.email?.message} label="Email"><input className={inputStyle} type="email" {...form.register("email")} /></Field>
        <Field error={form.formState.errors.password?.message} label="Initial password"><input className={inputStyle} type="password" {...form.register("password")} /></Field>
        <Field error={form.formState.errors.studentCode?.message} label="Student code"><input className={inputStyle} placeholder="Example: STU-001" {...form.register("studentCode")} /></Field>
        <Field error={form.formState.errors.classId?.message} label="Class"><select className={inputStyle} onChange={(event) => chooseClass(event.target.value)} value={selectedClassId}><option value="">Select class</option>{classes.map((schoolClass) => <option key={schoolClass.id} value={schoolClass.id}>{schoolClass.name}</option>)}</select></Field>
        <Field error={form.formState.errors.sectionId?.message} label="Section"><select className={inputStyle} disabled={!selectedClassId} {...form.register("sectionId")}><option value="">Select section</option>{sections.map((section) => <option key={section.id} value={section.id}>Section {section.name}</option>)}</select></Field>
        <button className="self-end rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-400" disabled={form.formState.isSubmitting} type="submit">{form.formState.isSubmitting ? "Creating..." : "Create student"}</button>
      </form>

      <h3 className="mt-8 text-base font-semibold text-slate-900">Enrolled students</h3>
      {isLoading ? <p className="mt-3 text-sm text-slate-600">Loading students...</p> : students.length === 0 ? <p className="mt-3 rounded-lg bg-slate-50 px-4 py-5 text-sm text-slate-600">No students have been enrolled yet.</p> : (
        <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="border-b border-slate-200 text-slate-500"><tr><th className="px-3 py-3">Student</th><th className="px-3 py-3">Code</th><th className="px-3 py-3">Class</th><th className="px-3 py-3">Section</th></tr></thead><tbody className="divide-y divide-slate-100">{students.map((student) => <tr key={student.id}><td className="px-3 py-3"><p className="font-semibold text-slate-900">{student.firstName} {student.lastName}</p><p className="mt-1 text-slate-500">{student.email}</p></td><td className="px-3 py-3 text-slate-600">{student.studentCode}</td><td className="px-3 py-3 text-slate-600">{student.className}</td><td className="px-3 py-3 text-slate-600">{student.sectionName}</td></tr>)}</tbody></table></div>
      )}
    </section>
  );
}

const inputStyle = "w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-100";

function Field({ children, error, label }: { children: React.ReactNode; error?: string; label: string }) {
  return <div><label className="mb-1 block text-sm font-medium text-slate-700">{label}</label>{children}{error && <p className="mt-1 text-sm text-red-600">{error}</p>}</div>;
}
