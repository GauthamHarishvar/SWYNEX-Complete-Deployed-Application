import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getApiErrorMessage } from "../services/api";
import { issueService } from "../services/issueService";
import {
  ISSUE_CATEGORIES,
  ISSUE_PRIORITIES,
  IssueCategory,
  IssuePriority,
} from "../types/issue";

interface FormErrors {
  title?: string;
  description?: string;
  category?: string;
  location?: string;
  reported_by?: string;
  priority?: string;
}

export const ReportIssue: React.FC = () => {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<IssueCategory | "">("");
  const [location, setLocation] = useState("");
  const [reportedBy, setReportedBy] = useState("");
  const [priority, setPriority] = useState<IssuePriority>("Medium");

  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validateForm = (): FormErrors => {
    const errors: FormErrors = {};
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const trimmedLocation = location.trim();
    const trimmedReporter = reportedBy.trim();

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

    if (!category) {
      errors.category = "Please select a category.";
    }

    if (!trimmedLocation) {
      errors.location = "Location is required.";
    } else if (trimmedLocation.length > 200) {
      errors.location = "Location cannot exceed 200 characters.";
    }

    if (!trimmedReporter) {
      errors.reported_by = "Reported By is required.";
    } else if (trimmedReporter.length > 120) {
      errors.reported_by = "Reported By cannot exceed 120 characters.";
    }

    if (!priority) {
      errors.priority = "Please select a priority.";
    }

    return errors;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitError(null);

    const errors = validateForm();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0 || !category) {
      return;
    }

    setSubmitting(true);
    try {
      const created = await issueService.createIssue({
        title: title.trim(),
        description: description.trim(),
        category,
        location: location.trim(),
        reported_by: reportedBy.trim(),
        priority,
      });

      navigate(`/issues/${created._id}`, {
        state: {
          successMessage: `Issue ${created.issue_number} has been reported successfully.`,
        },
      });
    } catch (err) {
      setSubmitError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Report Campus Issue</h1>
          <p className="mt-1 text-sm text-slate-600">
            Submit a maintenance request to store it in the CampusFix tracker.
          </p>
        </div>

        <Link
          to="/issues"
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Back to Issues
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        {submitError && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {submitError}
          </div>
        )}

        <div>
          <label htmlFor="title" className="block text-sm font-medium text-slate-700">
            Title <span className="text-rose-600">*</span>
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Broken ceiling fan in Lecture Hall 204"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-brand-600 focus:outline-none"
          />
          {fieldErrors.title && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.title}</p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-slate-700">
              Category <span className="text-rose-600">*</span>
            </label>
            <select
              id="category"
              value={category}
              onChange={(event) => setCategory(event.target.value as IssueCategory | "")}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-brand-600 focus:outline-none"
            >
              <option value="">Select category</option>
              {ISSUE_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            {fieldErrors.category && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.category}</p>
            )}
          </div>

          <div>
            <label htmlFor="priority" className="block text-sm font-medium text-slate-700">
              Priority <span className="text-rose-600">*</span>
            </label>
            <select
              id="priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value as IssuePriority)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-brand-600 focus:outline-none"
            >
              {ISSUE_PRIORITIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            {fieldErrors.priority && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.priority}</p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="location" className="block text-sm font-medium text-slate-700">
              Location <span className="text-rose-600">*</span>
            </label>
            <input
              id="location"
              type="text"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="e.g. Academic Block B - Room 204"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-brand-600 focus:outline-none"
            />
            {fieldErrors.location && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.location}</p>
            )}
          </div>

          <div>
            <label htmlFor="reported_by" className="block text-sm font-medium text-slate-700">
              Reported By <span className="text-rose-600">*</span>
            </label>
            <input
              id="reported_by"
              type="text"
              value={reportedBy}
              onChange={(event) => setReportedBy(event.target.value)}
              placeholder="e.g. Aarav Sharma (2025AIDS01)"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-brand-600 focus:outline-none"
            />
            {fieldErrors.reported_by && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.reported_by}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-slate-700">
            Description <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="description"
            rows={4}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe the problem clearly (minimum 10 characters)..."
            className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-brand-600 focus:outline-none"
          />
          {fieldErrors.description && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.description}</p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
          <Link
            to="/issues"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Submitting..." : "Submit Issue"}
          </button>
        </div>
      </form>
    </div>
  );
};
