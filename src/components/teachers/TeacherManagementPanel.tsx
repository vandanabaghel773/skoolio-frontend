import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { useEffect, useState } from "react";
import { type UseFormRegisterReturn, useForm } from "react-hook-form";
import { z } from "zod";

import { academicService } from "../../services/academic.service";
import { teacherService } from "../../services/teacher.service";
import type { SchoolClass, Section } from "../../types/academic.types";
import type { CreateTeacherInput, Teacher, TeacherAssignment } from "../../types/teacher.types";

const teacherSchema = z.object({
  firstName: z.string().trim().min(2, "First name is required."),
  lastName: z.string().trim().min(2, "Last name is required."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .regex(
      /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Include an uppercase letter, lowercase letter, and number.",
    ),
});

function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.error?.message ?? fallback;
  }

  return fallback;
}

export default function TeacherManagementPanel() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [assignments, setAssignments] = useState<TeacherAssignment[]>([]);
  const [selectedTeacherId, setSelectedTeacherId] = useState("");
  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedSectionId, setSelectedSectionId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingAssignments, setIsLoadingAssignments] = useState(false);
  const [isSubmittingAssignment, setIsSubmittingAssignment] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const teacherForm = useForm<CreateTeacherInput>({
    resolver: zodResolver(teacherSchema),
  });

  useEffect(() => {
    async function loadInitialData(): Promise<void> {
      try {
        const [schoolTeachers, schoolClasses] = await Promise.all([
          teacherService.getTeachers(),
          academicService.getClasses(),
        ]);
        setTeachers(schoolTeachers);
        setClasses(schoolClasses);
      } catch (error) {
        setApiError(getApiErrorMessage(error, "Unable to load teachers."));
      } finally {
        setIsLoading(false);
      }
    }

    void loadInitialData();
  }, []);

  useEffect(() => {
    if (!selectedTeacherId) {
      return;
    }

    async function loadAssignments(): Promise<void> {
      setIsLoadingAssignments(true);

      try {
        const teacherAssignments = await teacherService.getAssignments(
          selectedTeacherId,
        );
        setAssignments(teacherAssignments);
      } catch (error) {
        setApiError(getApiErrorMessage(error, "Unable to load assignments."));
      } finally {
        setIsLoadingAssignments(false);
      }
    }

    void loadAssignments();
  }, [selectedTeacherId]);

  useEffect(() => {
    if (!selectedClassId) {
      return;
    }

    async function loadSections(): Promise<void> {
      try {
        const classSections = await academicService.getSections(selectedClassId);
        setSections(classSections);
      } catch (error) {
        setApiError(getApiErrorMessage(error, "Unable to load sections."));
      }
    }

    void loadSections();
  }, [selectedClassId]);

  async function handleCreateTeacher(input: CreateTeacherInput): Promise<void> {
    setApiError(null);

    try {
      const teacher = await teacherService.createTeacher(input);
      setTeachers((currentTeachers) =>
        [...currentTeachers, teacher].sort((firstTeacher, secondTeacher) =>
          `${firstTeacher.firstName} ${firstTeacher.lastName}`.localeCompare(
            `${secondTeacher.firstName} ${secondTeacher.lastName}`,
          ),
        ),
      );
      setAssignments([]);
      setSelectedTeacherId(teacher.id);
      teacherForm.reset();
    } catch (error) {
      setApiError(getApiErrorMessage(error, "Unable to create teacher."));
    }
  }

  function selectTeacher(teacherId: string): void {
    setAssignments([]);
    setSelectedTeacherId(teacherId);
  }

  function selectClass(classId: string): void {
    setSections([]);
    setSelectedSectionId("");
    setSelectedClassId(classId);
  }

  async function handleCreateAssignment(): Promise<void> {
    if (!selectedTeacherId || !selectedClassId || !selectedSectionId) {
      setApiError("Select a teacher, class, and section before assigning.");
      return;
    }

    setApiError(null);
    setIsSubmittingAssignment(true);

    try {
      const assignment = await teacherService.createAssignment(selectedTeacherId, {
        classId: selectedClassId,
        sectionId: selectedSectionId,
      });
      setAssignments((currentAssignments) => [
        ...currentAssignments,
        assignment,
      ]);
      setSelectedSectionId("");
    } catch (error) {
      setApiError(getApiErrorMessage(error, "Unable to create assignment."));
    } finally {
      setIsSubmittingAssignment(false);
    }
  }

  return (
    <section className="mx-auto mt-6 max-w-5xl rounded-2xl bg-white p-6 shadow-sm sm:p-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Teachers</h2>
        <p className="mt-1 text-sm text-slate-600">
          Create teacher accounts and assign each teacher to permitted sections.
        </p>
      </div>

      {apiError && (
        <p className="mt-5 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {apiError}
        </p>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Add teacher</h3>
          <form
            className="mt-3 grid gap-3 sm:grid-cols-2"
            noValidate
            onSubmit={teacherForm.handleSubmit(handleCreateTeacher)}
          >
            <TextInput error={teacherForm.formState.errors.firstName?.message} id="teacherFirstName" label="First name" registration={teacherForm.register("firstName")} />
            <TextInput error={teacherForm.formState.errors.lastName?.message} id="teacherLastName" label="Last name" registration={teacherForm.register("lastName")} />
            <TextInput error={teacherForm.formState.errors.email?.message} id="teacherEmail" label="Email" registration={teacherForm.register("email")} type="email" />
            <TextInput error={teacherForm.formState.errors.password?.message} id="teacherPassword" label="Password" registration={teacherForm.register("password")} type="password" />
            <button
              className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-400 sm:col-span-2"
              disabled={teacherForm.formState.isSubmitting}
              type="submit"
            >
              {teacherForm.formState.isSubmitting ? "Creating..." : "Create teacher"}
            </button>
          </form>

          <h3 className="mt-8 text-base font-semibold text-slate-900">School teachers</h3>
          {isLoading ? (
            <p className="mt-3 text-sm text-slate-600">Loading teachers...</p>
          ) : teachers.length === 0 ? (
            <p className="mt-3 rounded-lg bg-slate-50 px-4 py-5 text-sm text-slate-600">No teachers have been created yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100 rounded-lg border border-slate-200">
              {teachers.map((teacher) => (
                <li key={teacher.id}>
                  <button
                    className={`w-full px-4 py-3 text-left text-sm transition ${selectedTeacherId === teacher.id ? "bg-indigo-50" : "hover:bg-slate-50"}`}
                    onClick={() => selectTeacher(teacher.id)}
                    type="button"
                  >
                    <p className="font-semibold text-slate-900">{teacher.firstName} {teacher.lastName}</p>
                    <p className="mt-1 text-slate-500">{teacher.email}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h3 className="text-base font-semibold text-slate-900">Class and section assignments</h3>
          {!selectedTeacherId ? (
            <p className="mt-3 rounded-lg bg-slate-50 px-4 py-5 text-sm text-slate-600">Select a teacher to manage assignments.</p>
          ) : (
            <>
              <div className="mt-3 grid gap-3">
                <select className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900" onChange={(event) => selectClass(event.target.value)} value={selectedClassId}>
                  <option value="">Select class</option>
                  {classes.map((schoolClass) => <option key={schoolClass.id} value={schoolClass.id}>{schoolClass.name}</option>)}
                </select>
                <select className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 disabled:bg-slate-100" disabled={!selectedClassId} onChange={(event) => setSelectedSectionId(event.target.value)} value={selectedSectionId}>
                  <option value="">Select section</option>
                  {sections.map((section) => <option key={section.id} value={section.id}>Section {section.name}</option>)}
                </select>
                <button className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-400" disabled={isSubmittingAssignment || !selectedClassId || !selectedSectionId} onClick={() => void handleCreateAssignment()} type="button">
                  {isSubmittingAssignment ? "Assigning..." : "Assign teacher"}
                </button>
              </div>

              <h4 className="mt-7 text-sm font-semibold text-slate-900">Current assignments</h4>
              {isLoadingAssignments ? (
                <p className="mt-3 text-sm text-slate-600">Loading assignments...</p>
              ) : assignments.length === 0 ? (
                <p className="mt-3 rounded-lg bg-slate-50 px-4 py-5 text-sm text-slate-600">This teacher has no assignments yet.</p>
              ) : (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {assignments.map((assignment) => <li className="rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-800" key={assignment.id}>{assignment.className} — Section {assignment.sectionName}</li>)}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

interface TextInputProps {
  error?: string;
  id: string;
  label: string;
  registration: UseFormRegisterReturn;
  type?: "email" | "password" | "text";
}

function TextInput({ error, id, label, registration, type = "text" }: TextInputProps) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor={id}>{label}</label>
      <input className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" id={id} type={type} {...registration} />
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
