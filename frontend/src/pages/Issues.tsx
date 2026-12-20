import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { IssueTable } from "../components/IssueTable";
import { getApiErrorMessage } from "../services/api";
import { issueService } from "../services/issueService";
import {
  ISSUE_CATEGORIES,
  ISSUE_STATUSES,
  Issue,
  IssueCategory,
  IssueStatus,
} from "../types/issue";

interface LocationState {
  successMessage?: string;
}

const PAGE_LIMIT = 10;

export const Issues: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const locationState = location.state as LocationState | null;

  const [issues, setIssues] = useState<Issue[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<IssueStatus | "">("");
  const [categoryFilter, setCategoryFilter] = useState<IssueCategory | "">("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(
    locationState?.successMessage || null
  );

  const [issueToDelete, setIssueToDelete] = useState<Issue | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (locationState?.successMessage) {
      setSuccessMessage(locationState.successMessage);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, locationState, navigate]);

  const isSearching = searchQuery.trim().length > 0;

  const fetchIssues = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await issueService.getIssues({
        page: isSearching ? 1 : page,
        limit: isSearching ? 100 : PAGE_LIMIT,
        status: statusFilter,
        category: categoryFilter,
      });
      setIssues(response.items);
      setTotal(response.total);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, isSearching, page, statusFilter]);

  useEffect(() => {
    fetchIssues();
  }, [fetchIssues]);

  const displayedIssues = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return issues;
    }
    return issues.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        item.issue_number.toLowerCase().includes(query)
    );
  }, [issues, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  const handleStatusChange = (value: string) => {
    setStatusFilter(value as IssueStatus | "");
    setPage(1);
  };

  const handleCategoryChange = (value: string) => {
    setCategoryFilter(value as IssueCategory | "");
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("");
    setCategoryFilter("");
    setPage(1);
  };

  const handleConfirmDelete = async () => {
    if (!issueToDelete) {
      return;
    }
    setDeleting(true);
    setError(null);

    try {
      await issueService.deleteIssue(issueToDelete._id);
      const deletedNumber = issueToDelete.issue_number;
      setIssueToDelete(null);
      setSuccessMessage(`Issue ${deletedNumber} was deleted successfully.`);

      if (!isSearching && issues.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await fetchIssues();
      }
    } catch (err) {
      setIssueToDelete(null);
      setError(getApiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilters = Boolean(searchQuery.trim() || statusFilter || categoryFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">All Issues</h1>
          <p className="mt-1 text-sm text-slate-600">
            Search, filter, inspect, update, and manage reported campus issues.
          </p>
        </div>

        <Link
          to="/report"
          className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          + Report Issue
        </Link>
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

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchIssues}
            className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-4">
        <div className="md:col-span-2">
          <label htmlFor="issue-search" className="block text-xs font-semibold text-slate-600">
            Search by Title or Issue Number
          </label>
          <input
            id="issue-search"
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search e.g. CF-2026 or ceiling fan..."
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="status-filter" className="block text-xs font-semibold text-slate-600">
            Status
          </label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(event) => handleStatusChange(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
          >
            <option value="">All Statuses</option>
            {ISSUE_STATUSES.map((statusValue) => (
              <option key={statusValue} value={statusValue}>
                {statusValue}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="category-filter" className="block text-xs font-semibold text-slate-600">
            Category
          </label>
          <select
            id="category-filter"
            value={categoryFilter}
            onChange={(event) => handleCategoryChange(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
          >
            <option value="">All Categories</option>
            {ISSUE_CATEGORIES.map((categoryValue) => (
              <option key={categoryValue} value={categoryValue}>
                {categoryValue}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
          Loading issues...
        </div>
      ) : displayedIssues.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-navy-900">
            {hasActiveFilters ? "No matching issues found" : "No issues available"}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {hasActiveFilters
              ? "Try adjusting your search query or clearing active filters."
              : "Get started by submitting the first campus maintenance issue."}
          </p>
          <div className="mt-4 flex justify-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Clear Filters
              </button>
            )}
            <Link
              to="/report"
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Report First Issue
            </Link>
          </div>
        </div>
      ) : (
        <>
          <IssueTable
            issues={displayedIssues}
            showActions={true}
            onDeleteClick={(issue) => setIssueToDelete(issue)}
          />

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
            <span>
              {isSearching
                ? `Showing ${displayedIssues.length} matching issue(s)`
                : `Showing page ${page} of ${totalPages} (${total} total issue${total === 1 ? "" : "s"})`}
            </span>

            {!isSearching && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </>
      )}

      <ConfirmDialog
        isOpen={issueToDelete !== null}
        title="Delete Issue"
        message={
          issueToDelete
            ? `Are you sure you want to delete ${issueToDelete.issue_number} ("${issueToDelete.title}")? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete Issue"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setIssueToDelete(null)}
      />
    </div>
  );
};
