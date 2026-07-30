import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { schoolService } from "../services/school.service";
import type { RegisterSchoolInput } from "../types/school.types";

const schoolRegistrationSchema = z.object({
  schoolName: z.string().trim().min(2, "School name is required."),
  schoolSlug: z
    .string()
    .trim()
    .min(3, "School slug must be at least 3 characters.")
    .max(100, "School slug cannot exceed 100 characters.")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers, and single hyphens only.",
    ),
  schoolEmail: z.string().trim().email("Enter a valid school email address."),
  phone: z
    .string()
    .trim()
    .min(7, "Phone number must contain at least 7 characters.")
    .max(20, "Phone number cannot exceed 20 characters.")
    .optional()
    .or(z.literal("")),
  adminFirstName: z.string().trim().min(2, "First name is required."),
  adminLastName: z.string().trim().min(2, "Last name is required."),
  adminEmail: z.string().trim().email("Enter a valid admin email address."),
  adminPassword: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .regex(
      /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Include an uppercase letter, lowercase letter, and number.",
    ),
});

export default function SchoolRegistrationPage() {
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterSchoolInput>({
    resolver: zodResolver(schoolRegistrationSchema),
  });

  async function onSubmit(
    values: RegisterSchoolInput,
  ): Promise<void> {
    setApiError(null);

    try {
      await schoolService.register({
        ...values,
        phone: values.phone || undefined,
      });

      setIsSubmitted(true);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setApiError(
          error.response?.data?.error?.message ??
            "We could not submit your registration. Please try again.",
        );
        return;
      }

      setApiError(
        "We could not submit your registration. Please try again.",
      );
    }
  }

  if (isSubmitted) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
        <section className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-xl shadow-slate-200/60">
          <p className="text-sm font-semibold tracking-wide text-indigo-600">
            SKOOLIO
          </p>

          <h1 className="mt-3 text-3xl font-bold text-slate-900">
            Registration submitted
          </h1>

          <p className="mt-3 text-slate-600">
            Your school is pending platform approval. Your SchoolAdmin account
            will be activated once approval is complete.
          </p>

          <Link
            className="mt-6 inline-flex rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white transition hover:bg-indigo-700"
            to="/login"
          >
            Return to sign in
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10">
      <section className="mx-auto w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-8">
        <div className="mb-8">
          <p className="text-sm font-semibold tracking-wide text-indigo-600">
            SKOOLIO
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Register your school
          </h1>

          <p className="mt-2 text-sm text-slate-600">
            Submit your school details and create the initial SchoolAdmin
            account.
          </p>
        </div>

        <form
          className="space-y-8"
          noValidate
          onSubmit={handleSubmit(onSubmit)}
        >
          <fieldset>
            <legend className="text-lg font-semibold text-slate-900">
              School details
            </legend>

            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <FormField
                error={errors.schoolName?.message}
                id="schoolName"
                label="School name"
              >
                <input
                  className={inputClassName}
                  id="schoolName"
                  type="text"
                  {...register("schoolName")}
                />
              </FormField>

              <FormField
                error={errors.schoolSlug?.message}
                hint="Example: greenwood-high"
                id="schoolSlug"
                label="School slug"
              >
                <input
                  className={inputClassName}
                  id="schoolSlug"
                  type="text"
                  {...register("schoolSlug")}
                />
              </FormField>

              <FormField
                error={errors.schoolEmail?.message}
                id="schoolEmail"
                label="School email"
              >
                <input
                  className={inputClassName}
                  id="schoolEmail"
                  type="email"
                  {...register("schoolEmail")}
                />
              </FormField>

              <FormField
                error={errors.phone?.message}
                hint="Optional"
                id="phone"
                label="Phone number"
              >
                <input
                  className={inputClassName}
                  id="phone"
                  type="tel"
                  {...register("phone")}
                />
              </FormField>
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-lg font-semibold text-slate-900">
              SchoolAdmin account
            </legend>

            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <FormField
                error={errors.adminFirstName?.message}
                id="adminFirstName"
                label="First name"
              >
                <input
                  className={inputClassName}
                  id="adminFirstName"
                  type="text"
                  {...register("adminFirstName")}
                />
              </FormField>

              <FormField
                error={errors.adminLastName?.message}
                id="adminLastName"
                label="Last name"
              >
                <input
                  className={inputClassName}
                  id="adminLastName"
                  type="text"
                  {...register("adminLastName")}
                />
              </FormField>

              <FormField
                error={errors.adminEmail?.message}
                id="adminEmail"
                label="Admin email"
              >
                <input
                  className={inputClassName}
                  id="adminEmail"
                  type="email"
                  {...register("adminEmail")}
                />
              </FormField>

              <FormField
                error={errors.adminPassword?.message}
                hint="At least 8 characters, including upper/lowercase and a number."
                id="adminPassword"
                label="Password"
              >
                <input
                  autoComplete="new-password"
                  className={inputClassName}
                  id="adminPassword"
                  type="password"
                  {...register("adminPassword")}
                />
              </FormField>
            </div>
          </fieldset>

          {apiError && (
            <p
              className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
              role="alert"
            >
              {apiError}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link
              className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
              to="/login"
            >
              Already have an account? Sign in
            </Link>

            <button
              className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-400"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Submitting..." : "Submit registration"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

const inputClassName =
  "w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";

interface FormFieldProps {
  children: React.ReactNode;
  error?: string;
  hint?: string;
  id: string;
  label: string;
}

function FormField({
  children,
  error,
  hint,
  id,
  label,
}: FormFieldProps) {
  return (
    <div>
      <label
        className="mb-2 block text-sm font-medium text-slate-700"
        htmlFor={id}
      >
        {label}
      </label>

      {children}

      {error ? (
        <p className="mt-1.5 text-sm text-red-600">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}