import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { IssueTable } from "../components/IssueTable";
import { StatCard } from "../components/StatCard";
import { getApiErrorMessage } from "../services/api";
import { issueService } from "../services/issueService";
import { Issue } from "../types/issue";

export const Dashboard: React.FC = () => {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [totalIssues, setTotalIssues] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const firstPage = await issueService.getIssues({ page: 1, limit: 100 });
      let allIssues = [...firstPage.items];

      if (firstPage.total > allIssues.length) {
        const totalPages = Math.ceil(firstPage.total / 100);
        for (let page = 2; page <= totalPages; page += 1) {
          const nextPage = await issueService.getIssues({ page, limit: 100 });
          allIssues = [...allIssues, ...nextPage.items];
        }
      }

      setIssues(allIssues);
      setTotalIssues(firstPage.total);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const submittedCount = issues.filter((item) => item.status === "Submitted").length;
  const inProgressCount = issues.filter((item) => item.status === "In Progress").length;
  const resolvedCount = issues.filter((item) => item.status === "Resolved").length;
  const recentIssues = issues.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Campus Overview</h1>
          <p className="mt-1 text-sm text-slate-600">
            Monitor reported maintenance complaints and track live resolution progress.
          </p>
        </div>

        <Link
          to="/report"
          className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          + Report Issue
        </Link>
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadDashboardData}
            className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Issues"
          value={loading ? "..." : totalIssues}
          accent="navy"
          helperText="All recorded campus complaints"
        />
        <StatCard
          label="Submitted Issues"
          value={loading ? "..." : submittedCount}
          accent="blue"
          helperText="Awaiting review or triage"
        />
        <StatCard
          label="In Progress"
          value={loading ? "..." : inProgressCount}
          accent="amber"
          helperText="Active maintenance work"
        />
        <StatCard
          label="Resolved Issues"
          value={loading ? "..." : resolvedCount}
          accent="emerald"
          helperText="Completed maintenance tasks"
        />
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-navy-900">Recent Issues</h2>
            <p className="text-xs text-slate-500">
              Showing the latest {recentIssues.length} reported issues from MongoDB.
            </p>
          </div>
          <Link
            to="/issues"
            className="text-sm font-medium text-brand-600 hover:text-brand-700 hover:underline"
          >
            View All Issues →
          </Link>
        </div>

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
            Loading recent issues...
          </div>
        ) : recentIssues.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-base font-semibold text-navy-900">No issues reported yet</p>
            <p className="mt-1 text-sm text-slate-500">
              Create the first campus maintenance report to start tracking issues.
            </p>
            <Link
              to="/report"
              className="mt-4 inline-block rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Report First Issue
            </Link>
          </div>
        ) : (
          <IssueTable issues={recentIssues} showActions={true} />
        )}
      </section>
    </div>
  );
};
