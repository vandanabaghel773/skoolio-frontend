import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { academicService } from "../../services/academic.service";
import type {
  CreateSchoolClassInput,
  CreateSectionInput,
  SchoolClass,
  Section,
} from "../../types/academic.types";

const classSchema = z.object({
  name: z.string().trim().min(1, "Class name is required.").max(100),
});

const sectionSchema = z.object({
  name: z.string().trim().min(1, "Section name is required.").max(50),
});

function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.error?.message ?? fallback;
  }

  return fallback;
}

export default function AcademicSetupPanel() {
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [isLoadingClasses, setIsLoadingClasses] = useState(true);
  const [isLoadingSections, setIsLoadingSections] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const classForm = useForm<CreateSchoolClassInput>({
    resolver: zodResolver(classSchema),
  });
  const sectionForm = useForm<CreateSectionInput>({
    resolver: zodResolver(sectionSchema),
  });

  useEffect(() => {
    async function loadClasses(): Promise<void> {
      try {
        const schoolClasses = await academicService.getClasses();
        setClasses(schoolClasses);
      } catch (error) {
        setApiError(getApiErrorMessage(error, "Unable to load classes."));
      } finally {
        setIsLoadingClasses(false);
      }
    }

    void loadClasses();
  }, []);

  useEffect(() => {
    if (!selectedClassId) {
      return;
    }

    async function loadSections(): Promise<void> {
      setIsLoadingSections(true);
      setApiError(null);

      try {
        const classSections = await academicService.getSections(selectedClassId);
        setSections(classSections);
      } catch (error) {
        setApiError(getApiErrorMessage(error, "Unable to load sections."));
      } finally {
        setIsLoadingSections(false);
      }
    }

    void loadSections();
  }, [selectedClassId]);

  async function handleCreateClass(
    input: CreateSchoolClassInput,
  ): Promise<void> {
    setApiError(null);

    try {
      const schoolClass = await academicService.createClass(input);

      setClasses((currentClasses) =>
        [...currentClasses, schoolClass].sort((firstClass, secondClass) =>
          firstClass.name.localeCompare(secondClass.name),
        ),
      );
      setSections([]);
      setSelectedClassId(schoolClass.id);
      classForm.reset();
    } catch (error) {
      setApiError(getApiErrorMessage(error, "Unable to create class."));
    }
  }

  async function handleCreateSection(
    input: CreateSectionInput,
  ): Promise<void> {
    if (!selectedClassId) {
      return;
    }

    setApiError(null);

    try {
      const section = await academicService.createSection(selectedClassId, input);

      setSections((currentSections) =>
        [...currentSections, section].sort((firstSection, secondSection) =>
          firstSection.name.localeCompare(secondSection.name),
        ),
      );
      sectionForm.reset();
    } catch (error) {
      setApiError(getApiErrorMessage(error, "Unable to create section."));
    }
  }

  function selectClass(classId: string): void {
    setSections([]);
    setSelectedClassId(classId);
  }

  return (
    <section className="mx-auto mt-6 max-w-5xl rounded-2xl bg-white p-6 shadow-sm sm:p-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Academic setup</h2>
        <p className="mt-1 text-sm text-slate-600">
          Create classes and their sections before enrolling students or
          assigning teachers.
        </p>
      </div>

      {apiError && (
        <p
          className="mt-5 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
          role="alert"
        >
          {apiError}
        </p>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Classes</h3>

          <form
            className="mt-3 flex gap-2"
            noValidate
            onSubmit={classForm.handleSubmit(handleCreateClass)}
          >
            <div className="flex-1">
              <label className="sr-only" htmlFor="className">
                Class name
              </label>
              <input
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                id="className"
                placeholder="Example: Grade 10"
                type="text"
                {...classForm.register("name")}
              />
              {classForm.formState.errors.name && (
                <p className="mt-1 text-sm text-red-600">
                  {classForm.formState.errors.name.message}
                </p>
              )}
            </div>

            <button
              className="h-10 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-400"
              disabled={classForm.formState.isSubmitting}
              type="submit"
            >
              {classForm.formState.isSubmitting ? "Adding..." : "Add class"}
            </button>
          </form>

          {isLoadingClasses ? (
            <p className="mt-5 text-sm text-slate-600">Loading classes...</p>
          ) : classes.length === 0 ? (
            <p className="mt-5 rounded-lg bg-slate-50 px-4 py-5 text-sm text-slate-600">
              No classes have been created yet.
            </p>
          ) : (
            <ul className="mt-5 divide-y divide-slate-100 rounded-lg border border-slate-200">
              {classes.map((schoolClass) => (
                <li key={schoolClass.id}>
                  <button
                    className={`flex w-full items-center justify-between px-4 py-3 text-left text-sm transition ${
                      selectedClassId === schoolClass.id
                        ? "bg-indigo-50 text-indigo-800"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                    onClick={() => selectClass(schoolClass.id)}
                    type="button"
                  >
                    <span className="font-medium">{schoolClass.name}</span>
                    <span className="text-xs">Manage sections</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h3 className="text-base font-semibold text-slate-900">Sections</h3>

          {!selectedClassId ? (
            <p className="mt-5 rounded-lg bg-slate-50 px-4 py-5 text-sm text-slate-600">
              Select a class to view or add its sections.
            </p>
          ) : (
            <>
              <form
                className="mt-3 flex gap-2"
                noValidate
                onSubmit={sectionForm.handleSubmit(handleCreateSection)}
              >
                <div className="flex-1">
                  <label className="sr-only" htmlFor="sectionName">
                    Section name
                  </label>
                  <input
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                    id="sectionName"
                    placeholder="Example: A"
                    type="text"
                    {...sectionForm.register("name")}
                  />
                  {sectionForm.formState.errors.name && (
                    <p className="mt-1 text-sm text-red-600">
                      {sectionForm.formState.errors.name.message}
                    </p>
                  )}
                </div>

                <button
                  className="h-10 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-400"
                  disabled={sectionForm.formState.isSubmitting}
                  type="submit"
                >
                  {sectionForm.formState.isSubmitting
                    ? "Adding..."
                    : "Add section"}
                </button>
              </form>

              {isLoadingSections ? (
                <p className="mt-5 text-sm text-slate-600">
                  Loading sections...
                </p>
              ) : sections.length === 0 ? (
                <p className="mt-5 rounded-lg bg-slate-50 px-4 py-5 text-sm text-slate-600">
                  No sections have been created for this class.
                </p>
              ) : (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {sections.map((section) => (
                    <li
                      className="rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-800"
                      key={section.id}
                    >
                      Section {section.name}
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
