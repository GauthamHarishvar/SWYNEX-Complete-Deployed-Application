import React, { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getApiErrorMessage } from "../services/api";
import { issueService } from "../services/issueService";
import {
  ISSUE_CATEGORIES,
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
  Issue,
  IssueCategory,
  IssuePriority,
  IssueStatus,
} from "../types/issue";

interface EditFormErrors {
  title?: string;
  description?: string;
  location?: string;
  assigned_to?: string;
}

export const EditIssue: React.FC = () => {
  const { issueId } = useParams<{ issueId: string }>();

  const [issue, setIssue] = useState<Issue | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<IssueCategory>("Electrical");
  const [location, setLocation] = useState("");
  const [priority, setPriority] = useState<IssuePriority>("Medium");
  const [status, setStatus] = useState<IssueStatus>("Submitted");
  const [assignedTo, setAssignedTo] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<EditFormErrors>({});

  const populateForm = (data: Issue) => {
    setIssue(data);
    setTitle(data.title);
    setDescription(data.description);
    setCategory(data.category);
    setLocation(data.location);
    setPriority(data.priority);
    setStatus(data.status);
    setAssignedTo(data.assigned_to || "");
  };

  const fetchIssue = useCallback(async () => {
    if (!issueId) {
      setLoadError("Missing issue ID.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError(null);
    try {
      const data = await issueService.getIssueById(issueId);
      populateForm(data);
    } catch (err) {
      setLoadError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [issueId]);

  useEffect(() => {
    fetchIssue();
  }, [fetchIssue]);

  const validateForm = (): EditFormErrors => {
    const errors: EditFormErrors = {};
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const trimmedLocation = location.trim();
    const trimmedAssigned = assignedTo.trim();

    if (!trimmedTitle) {
      errors.title = "Title is required.";
    } else if (trimmedTitle.length < 5 || trimmedTitle.length > 120) {
      errors.title = "Title must be between 5 and 120 characters.";
    }

    if (!trimmedDescription) {
      errors.description = "Description is required.";
    } else if (trimmedDescription.length < 10 || trimmedDescription.length > 2000) {
      errors.description = "Description must be between 10 and 2000 characters.";
    }

    if (!trimmedLocation) {
      errors.location = "Location is required.";
    } else if (trimmedLocation.length > 200) {
      errors.location = "Location cannot exceed 200 characters.";
    }

    if (trimmedAssigned.length > 120) {
      errors.assigned_to = "Assigned staff name cannot exceed 120 characters.";
    }

    return errors;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!issueId) {
      return;
    }

    setSubmitError(null);
    setSuccessMessage(null);

    const errors = validateForm();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setSaving(true);
    try {
      const updated = await issueService.updateIssue(issueId, {
        title: title.trim(),
        description: description.trim(),
        category,
        location: location.trim(),
        priority,
        status,
        assigned_to: assignedTo.trim() ? assignedTo.trim() : null,
      });

      populateForm(updated);
      setSuccessMessage("Issue updated successfully.");
    } catch (err) {
      setSubmitError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
        Loading issue for editing...
      </div>
    );
  }

  if (loadError || !issue) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 rounded-xl border border-rose-200 bg-white p-6 shadow-sm">
        <h1 className="text-lg font-semibold text-rose-800">Unable to load issue</h1>
        <p className="text-sm text-slate-600">{loadError || "Issue not found."}</p>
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
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs font-semibold text-brand-700">
            {issue.issue_number}
          </span>
          <h1 className="mt-1 text-2xl font-bold text-navy-900">Edit Issue</h1>
          <p className="mt-1 text-sm text-slate-600">
            Update issue details, priority, status, or assigned maintenance staff.
          </p>
        </div>

        <div className="flex gap-2.5">
          <Link
            to={`/issues/${issue._id}`}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            View Details
          </Link>
          <Link
            to="/issues"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Back to Issues
          </Link>
        </div>
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-100/70 p-4 text-xs text-slate-600 sm:grid-cols-3">
        <div>
          <span className="block font-semibold uppercase text-slate-500">Issue Number</span>
          <span className="mt-0.5 block font-mono font-semibold text-navy-900">
            {issue.issue_number}
          </span>
        </div>
        <div>
          <span className="block font-semibold uppercase text-slate-500">Reported By</span>
          <span className="mt-0.5 block font-medium text-slate-800">{issue.reported_by}</span>
        </div>
        <div>
          <span className="block font-semibold uppercase text-slate-500">Last Updated</span>
          <span className="mt-0.5 block font-medium text-slate-800">
            {new Date(issue.updated_at).toLocaleString()}
          </span>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        {successMessage && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {successMessage}
          </div>
        )}

        {submitError && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {submitError}
          </div>
        )}

        <div>
          <label htmlFor="edit-title" className="block text-sm font-medium text-slate-700">
            Title <span className="text-rose-600">*</span>
          </label>
          <input
            id="edit-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-brand-600 focus:outline-none"
          />
          {fieldErrors.title && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.title}</p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="edit-category" className="block text-sm font-medium text-slate-700">
              Category
            </label>
            <select
              id="edit-category"
              value={category}
              onChange={(event) => setCategory(event.target.value as IssueCategory)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
            >
              {ISSUE_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="edit-priority" className="block text-sm font-medium text-slate-700">
              Priority
            </label>
            <select
              id="edit-priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value as IssuePriority)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
            >
              {ISSUE_PRIORITIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="edit-status" className="block text-sm font-medium text-slate-700">
              Status
            </label>
            <select
              id="edit-status"
              value={status}
              onChange={(event) => setStatus(event.target.value as IssueStatus)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
            >
              {ISSUE_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="edit-location" className="block text-sm font-medium text-slate-700">
              Location <span className="text-rose-600">*</span>
            </label>
            <input
              id="edit-location"
              type="text"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-brand-600 focus:outline-none"
            />
            {fieldErrors.location && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.location}</p>
            )}
          </div>

          <div>
            <label htmlFor="edit-assigned" className="block text-sm font-medium text-slate-700">
              Assigned Staff (Optional)
            </label>
            <input
              id="edit-assigned"
              type="text"
              value={assignedTo}
              onChange={(event) => setAssignedTo(event.target.value)}
              placeholder="Leave blank if unassigned"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-brand-600 focus:outline-none"
            />
            {fieldErrors.assigned_to && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.assigned_to}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="edit-description" className="block text-sm font-medium text-slate-700">
            Description <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="edit-description"
            rows={4}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-brand-600 focus:outline-none"
          />
          {fieldErrors.description && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.description}</p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
          <Link
            to={`/issues/${issue._id}`}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};
