import React from "react";
import { Link } from "react-router-dom";
import { Issue } from "../types/issue";
import { PriorityBadge, StatusBadge } from "./StatusBadge";

interface IssueTableProps {
  issues: Issue[];
  showActions?: boolean;
  onDeleteClick?: (issue: Issue) => void;
}

export const IssueTable: React.FC<IssueTableProps> = ({
  issues,
  showActions = true,
  onDeleteClick,
}) => {
  const formatDate = (value: string) => {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return value;
    }
    return parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
          <tr>
            <th className="px-4 py-3.5">Issue No.</th>
            <th className="px-4 py-3.5">Title</th>
            <th className="px-4 py-3.5">Category</th>
            <th className="px-4 py-3.5">Location</th>
            <th className="px-4 py-3.5">Priority</th>
            <th className="px-4 py-3.5">Status</th>
            <th className="px-4 py-3.5">Date</th>
            {showActions && <th className="px-4 py-3.5 text-right">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {issues.map((issue) => (
            <tr key={issue._id} className="hover:bg-slate-50/80">
              <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-navy-700">
                <Link to={`/issues/${issue._id}`} className="hover:underline">
                  {issue.issue_number}
                </Link>
              </td>
              <td className="max-w-xs px-4 py-3.5 font-medium text-slate-900">
                <Link
                  to={`/issues/${issue._id}`}
                  className="line-clamp-1 hover:text-brand-600"
                >
                  {issue.title}
                </Link>
              </td>
              <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                {issue.category}
              </td>
              <td className="max-w-[180px] truncate px-4 py-3.5 text-slate-600">
                {issue.location}
              </td>
              <td className="whitespace-nowrap px-4 py-3.5">
                <PriorityBadge priority={issue.priority} />
              </td>
              <td className="whitespace-nowrap px-4 py-3.5">
                <StatusBadge status={issue.status} />
              </td>
              <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500">
                {formatDate(issue.created_at)}
              </td>
              {showActions && (
                <td className="whitespace-nowrap px-4 py-3.5 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      to={`/issues/${issue._id}`}
                      className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      View
                    </Link>
                    <Link
                      to={`/issues/${issue._id}/edit`}
                      className="rounded-md border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-100"
                    >
                      Edit
                    </Link>
                    {onDeleteClick && (
                      <button
                        type="button"
                        onClick={() => onDeleteClick(issue)}
                        className="rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
