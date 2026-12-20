import React, { useCallback, useEffect, useState } from "react";
import { getApiErrorMessage } from "../services/api";
import { issueService } from "../services/issueService";
import { HealthResponse, ISSUE_CATEGORIES, ISSUE_STATUSES } from "../types/issue";

export const About: React.FC = () => {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkHealth = useCallback(async () => {
    setChecking(true);
    setError(null);
    try {
      const response = await issueService.getHealth();
      setHealth(response);
    } catch (err) {
      setHealth(null);
      setError(getApiErrorMessage(err));
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">About CampusFix</h1>
        <p className="mt-1 text-sm text-slate-600">
          Smart Campus Issue Reporting and Resolution Platform built for the SWYNEX
          Technologies Full Stack Development Internship.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-navy-900">Backend Connection Status</h2>
            <p className="text-xs text-slate-500">
              Live status from <code className="text-xs">GET /api/v1/health</code>
            </p>
          </div>
          <button
            type="button"
            onClick={checkHealth}
            disabled={checking}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            {checking ? "Checking..." : "Refresh Status"}
          </button>
        </div>

        <div className="mt-4">
          {checking ? (
            <p className="text-sm text-slate-500">Checking API and MongoDB connectivity...</p>
          ) : error ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {error}
            </div>
          ) : health ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <span className="text-xs font-semibold uppercase text-slate-500">API Status</span>
                <p className="mt-1 text-sm font-semibold text-emerald-700">{health.status}</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <span className="text-xs font-semibold uppercase text-slate-500">
                  MongoDB Status
                </span>
                <p
                  className={`mt-1 text-sm font-semibold ${
                    health.database === "connected" ? "text-emerald-700" : "text-rose-700"
                  }`}
                >
                  {health.database}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-navy-900">Supported Categories</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {ISSUE_CATEGORIES.map((category) => (
              <li
                key={category}
                className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
              >
                {category}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-navy-900">Issue Workflow Statuses</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {ISSUE_STATUSES.map((statusValue) => (
              <li
                key={statusValue}
                className="rounded-md bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700"
              >
                {statusValue}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
