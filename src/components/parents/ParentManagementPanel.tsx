import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { parentService } from "../../services/parent.service";
import { studentService } from "../../services/student.service";
import type { CreateParentInput, Parent } from "../../types/parent.types";
import type { Student } from "../../types/student.types";

const parentSchema = z.object({
  firstName: z.string().trim().min(2, "First name is required."),
  lastName: z.string().trim().min(2, "Last name is required."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .regex(
      /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Include uppercase, lowercase, and a number.",
    ),
});

function errorMessage(error: unknown, fallback: string): string {
  return axios.isAxiosError(error)
    ? error.response?.data?.error?.message ?? fallback
    : fallback;
}

export default function ParentManagementPanel() {
  const [parents, setParents] = useState<Parent[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedParentId, setSelectedParentId] = useState("");
  const [selectedStudentProfileId, setSelectedStudentProfileId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isLinking, setIsLinking] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const form = useForm<CreateParentInput>({
    resolver: zodResolver(parentSchema),
  });

  useEffect(() => {
    async function loadData(): Promise<void> {
      try {
        const [schoolParents, schoolStudents] = await Promise.all([
          parentService.getParents(),
          studentService.getStudents(),
        ]);
        setParents(schoolParents);
        setStudents(schoolStudents);
      } catch (error) {
        setApiError(errorMessage(error, "Unable to load parent data."));
      } finally {
        setIsLoading(false);
      }
    }

    void loadData();
  }, []);

  async function createParent(input: CreateParentInput): Promise<void> {
    setApiError(null);
    setSuccessMessage(null);

    try {
      const parent = await parentService.createParent(input);
      setParents((currentParents) =>
        [...currentParents, parent].sort((first, second) =>
          `${first.firstName} ${first.lastName}`.localeCompare(
            `${second.firstName} ${second.lastName}`,
          ),
        ),
      );
      setSelectedParentId(parent.id);
      form.reset();
      setSuccessMessage("Parent account created successfully.");
    } catch (error) {
      setApiError(errorMessage(error, "Unable to create parent."));
    }
  }

  async function linkStudent(): Promise<void> {
    if (!selectedParentId || !selectedStudentProfileId) {
      setApiError("Select both a parent and a student first.");
      return;
    }

    setApiError(null);
    setSuccessMessage(null);
    setIsLinking(true);

    try {
      await parentService.linkStudent(
        selectedParentId,
        selectedStudentProfileId,
      );
      setSelectedStudentProfileId("");
      setSuccessMessage("Parent linked to student successfully.");
    } catch (error) {
      setApiError(errorMessage(error, "Unable to link parent and student."));
    } finally {
      setIsLinking(false);
    }
  }

  return (
    <section className="mx-auto mt-6 max-w-5xl rounded-2xl bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-bold text-slate-900">Parents</h2>
      <p className="mt-1 text-sm text-slate-600">
        Create parent accounts and link them to enrolled students.
      </p>

      {apiError && (
        <p className="mt-5 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {apiError}
        </p>
      )}
      {successMessage && (
        <p className="mt-5 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700" role="status">
          {successMessage}
        </p>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Add parent</h3>
          <form className="mt-3 grid gap-3 sm:grid-cols-2" noValidate onSubmit={form.handleSubmit(createParent)}>
            <Input label="First name" error={form.formState.errors.firstName?.message}><input className={inputStyle} {...form.register("firstName")} /></Input>
            <Input label="Last name" error={form.formState.errors.lastName?.message}><input className={inputStyle} {...form.register("lastName")} /></Input>
            <Input label="Email" error={form.formState.errors.email?.message}><input className={inputStyle} type="email" {...form.register("email")} /></Input>
            <Input label="Initial password" error={form.formState.errors.password?.message}><input className={inputStyle} type="password" {...form.register("password")} /></Input>
            <button className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-400 sm:col-span-2" disabled={form.formState.isSubmitting} type="submit">
              {form.formState.isSubmitting ? "Creating..." : "Create parent"}
            </button>
          </form>

          <h3 className="mt-8 text-base font-semibold text-slate-900">School parents</h3>
          {isLoading ? <p className="mt-3 text-sm text-slate-600">Loading parents...</p> : parents.length === 0 ? <p className="mt-3 rounded-lg bg-slate-50 px-4 py-5 text-sm text-slate-600">No parents have been created yet.</p> : (
            <ul className="mt-3 divide-y divide-slate-100 rounded-lg border border-slate-200">
              {parents.map((parent) => <li key={parent.id}><button className={`w-full px-4 py-3 text-left text-sm transition ${selectedParentId === parent.id ? "bg-indigo-50" : "hover:bg-slate-50"}`} onClick={() => setSelectedParentId(parent.id)} type="button"><p className="font-semibold text-slate-900">{parent.firstName} {parent.lastName}</p><p className="mt-1 text-slate-500">{parent.email}</p></button></li>)}
            </ul>
          )}
        </div>

        <div>
          <h3 className="text-base font-semibold text-slate-900">Link a child</h3>
          {!selectedParentId ? <p className="mt-3 rounded-lg bg-slate-50 px-4 py-5 text-sm text-slate-600">Select a parent to link a student.</p> : (
            <div className="mt-3 space-y-3">
              <select className={inputStyle} onChange={(event) => setSelectedStudentProfileId(event.target.value)} value={selectedStudentProfileId}>
                <option value="">Select student</option>
                {students.map((student) => <option key={student.id} value={student.id}>{student.firstName} {student.lastName} — {student.studentCode} ({student.className}, {student.sectionName})</option>)}
              </select>
              <button className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-400" disabled={isLinking || !selectedStudentProfileId} onClick={() => void linkStudent()} type="button">{isLinking ? "Linking..." : "Link student"}</button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

const inputStyle = "w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-100";

function Input({ children, error, label }: { children: React.ReactNode; error?: string; label: string }) {
  return <div><label className="mb-1 block text-sm font-medium text-slate-700">{label}</label>{children}{error && <p className="mt-1 text-sm text-red-600">{error}</p>}</div>;
}
