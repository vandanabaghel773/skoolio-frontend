import axios from "axios";
import { useEffect, useState } from "react";

import { platformService } from "../../services/platform.service";
import type { PendingSchool } from "../../types/platform.types";

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
  }).format(new Date(value));
}

export default function PendingSchoolsPanel() {
  const [schools, setSchools] = useState<PendingSchool[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isApprovingSchoolId, setIsApprovingSchoolId] = useState<
    string | null
  >(null);
  const [isRejectingSchoolId, setIsRejectingSchoolId] = useState<
    string | null
  >(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadPendingSchools(): Promise<void> {
      try {
        const pendingSchools = await platformService.getPendingSchools();
        setSchools(pendingSchools);
      } catch (requestError) {
        if (axios.isAxiosError(requestError)) {
          setError(
            requestError.response?.data?.error?.message ??
              "Unable to load pending schools.",
          );
          return;
        }

        setError("Unable to load pending schools.");
      } finally {
        setIsLoading(false);
      }
    }

    void loadPendingSchools();
  }, []);

  async function handleApprove(school: PendingSchool): Promise<void> {
    const hasConfirmed = window.confirm(
      `Approve ${school.name}? Its SchoolAdmin account will become active.`,
    );

    if (!hasConfirmed) {
      return;
    }

    setError(null);
    setIsApprovingSchoolId(school.id);

    try {
      await platformService.approveSchool(school.id);
      setSchools((currentSchools) =>
        currentSchools.filter((currentSchool) => currentSchool.id !== school.id),
      );
    } catch (requestError) {
      if (axios.isAxiosError(requestError)) {
        setError(
          requestError.response?.data?.error?.message ??
            `Unable to approve ${school.name}.`,
        );
        return;
      }

      setError(`Unable to approve ${school.name}.`);
    } finally {
      setIsApprovingSchoolId(null);
    }
  }

  async function handleReject(school: PendingSchool): Promise<void> {
    const hasConfirmed = window.confirm(
      `Reject ${school.name}? Its SchoolAdmin account will remain inactive.`,
    );

    if (!hasConfirmed) {
      return;
    }

    setError(null);
    setIsRejectingSchoolId(school.id);

    try {
      await platformService.rejectSchool(school.id);
      setSchools((currentSchools) =>
        currentSchools.filter((currentSchool) => currentSchool.id !== school.id),
      );
    } catch (requestError) {
      if (axios.isAxiosError(requestError)) {
        setError(
          requestError.response?.data?.error?.message ??
            `Unable to reject ${school.name}.`,
        );
        return;
      }

      setError(`Unable to reject ${school.name}.`);
    } finally {
      setIsRejectingSchoolId(null);
    }
  }

  return (
    <section className="mx-auto mt-6 max-w-5xl rounded-2xl bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Pending school registrations
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Review registrations before activating SchoolAdmin accounts.
          </p>
        </div>

        <span className="w-fit rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">
          {schools.length} pending
        </span>
      </div>

      {error && (
        <p
          className="mt-5 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
          role="alert"
        >
          {error}
        </p>
      )}

      {isLoading ? (
        <p className="mt-6 text-sm text-slate-600">
          Loading pending registrations...
        </p>
      ) : schools.length === 0 ? (
        <p className="mt-6 rounded-lg bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
          There are no pending school registrations.
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="px-3 py-3 font-semibold">School</th>
                <th className="px-3 py-3 font-semibold">Contact</th>
                <th className="px-3 py-3 font-semibold">Submitted</th>
                <th className="px-3 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {schools.map((school) => (
                <tr key={school.id}>
                  <td className="px-3 py-4">
                    <p className="font-semibold text-slate-900">{school.name}</p>
                    <p className="mt-1 text-slate-500">{school.slug}</p>
                  </td>
                  <td className="px-3 py-4 text-slate-600">
                    <p>{school.email}</p>
                    {school.phone && <p className="mt-1">{school.phone}</p>}
                  </td>
                  <td className="px-3 py-4 text-slate-600">
                    {formatDate(school.createdAt)}
                  </td>
                  <td className="px-3 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        className="rounded-lg bg-emerald-600 px-3 py-2 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-400"
                        disabled={
                          isApprovingSchoolId !== null ||
                          isRejectingSchoolId !== null
                        }
                        onClick={() => void handleApprove(school)}
                        type="button"
                      >
                        {isApprovingSchoolId === school.id
                          ? "Approving..."
                          : "Approve"}
                      </button>

                      <button
                        className="rounded-lg border border-red-200 px-3 py-2 font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                        disabled={
                          isApprovingSchoolId !== null ||
                          isRejectingSchoolId !== null
                        }
                        onClick={() => void handleReject(school)}
                        type="button"
                      >
                        {isRejectingSchoolId === school.id
                          ? "Rejecting..."
                          : "Reject"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
