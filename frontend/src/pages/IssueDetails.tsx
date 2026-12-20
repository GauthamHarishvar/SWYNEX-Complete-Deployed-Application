import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { PriorityBadge, StatusBadge } from "../components/StatusBadge";
import { getApiErrorMessage } from "../services/api";
import { issueService } from "../services/issueService";
import { Issue } from "../types/issue";

interface LocationState {
  successMessage?: string;
}

export const IssueDetails: React.FC = () => {
  const { issueId } = useParams<{ issueId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const locationState = location.state as LocationState | null;

  const [issue, setIssue] = useState<Issue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(
    locationState?.successMessage || null
  );

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (locationState?.successMessage) {
      setSuccessMessage(locationState.successMessage);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, locationState, navigate]);

  const fetchIssue = useCallback(async () => {
    if (!issueId) {
      setError("Missing issue ID.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await issueService.getIssueById(issueId);
      setIssue(data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [issueId]);

  useEffect(() => {
    fetchIssue();
  }, [fetchIssue]);

  const handleDelete = async () => {
    if (!issue) {
      return;
    }

    setDeleting(true);
    setError(null);
    try {
      await issueService.deleteIssue(issue._id);
      navigate("/issues", {
        state: {
          successMessage: `Issue ${issue.issue_number} was deleted successfully.`,
        },
      });
    } catch (err) {
      setConfirmDeleteOpen(false);
      setError(getApiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const formatDateTime = (value: string) => {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return value;
    }
    return parsed.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
        Loading issue details...
      </div>
    );
  }

  if (error || !issue) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 rounded-xl border border-rose-200 bg-white p-6 shadow-sm">
        <h1 className="text-lg font-semibold text-rose-800">Unable to load issue</h1>
        <p className="text-sm text-slate-600">{error || "Issue could not be found."}</p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={fetchIssue}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Retry
          </button>
          <Link
            to="/issues"
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Back to Issues
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs font-semibold text-brand-700">
            {issue.issue_number}
          </span>
          <h1 className="mt-1 text-2xl font-bold text-navy-900">{issue.title}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/issues"
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Back to Issues
          </Link>
          <Link
            to={`/issues/${issue._id}/edit`}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Edit Issue
          </Link>
          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100"
          >
            Delete Issue
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span>{successMessage}</span>
          <button
            type="button"
            onClick={() => setSuccessMessage(null)}
            className="text-xs font-semibold text-emerald-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Description
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {issue.description}
            </p>
          </div>

          <div className="grid gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Category
              </p>
              <p className="mt-1 text-sm font-medium text-slate-900">{issue.category}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Location
              </p>
              <p className="mt-1 text-sm font-medium text-slate-900">{issue.location}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Reported By
              </p>
              <p className="mt-1 text-sm font-medium text-slate-900">{issue.reported_by}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Assigned Staff
              </p>
              <p className="mt-1 text-sm font-medium text-slate-900">
                {issue.assigned_to || "Unassigned"}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Current Status
            </p>
            <div className="mt-2">
              <StatusBadge status={issue.status} />
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Priority
            </p>
            <div className="mt-2">
              <PriorityBadge priority={issue.priority} />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Created Date
            </p>
            <p className="mt-1 text-sm text-slate-700">{formatDateTime(issue.created_at)}</p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Last Updated Date
            </p>
            <p className="mt-1 text-sm text-slate-700">{formatDateTime(issue.updated_at)}</p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Record ID
            </p>
            <p className="mt-1 break-all font-mono text-xs text-slate-500">{issue._id}</p>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmDeleteOpen}
        title="Delete Issue"
        message={`Are you sure you want to delete ${issue.issue_number} ("${issue.title}")? This action cannot be undone.`}
        confirmLabel="Delete Issue"
        isLoading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
};
