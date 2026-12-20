import React from "react";
import { IssuePriority, IssueStatus } from "../types/issue";

const STATUS_CLASSES: Record<IssueStatus, string> = {
  Submitted: "bg-blue-50 text-blue-700 ring-blue-600/20",
  Acknowledged: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  Assigned: "bg-purple-50 text-purple-700 ring-purple-600/20",
  "In Progress": "bg-amber-50 text-amber-800 ring-amber-600/20",
  Resolved: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Closed: "bg-slate-100 text-slate-700 ring-slate-600/20",
  Rejected: "bg-rose-50 text-rose-700 ring-rose-600/20",
};

const PRIORITY_CLASSES: Record<IssuePriority, string> = {
  Low: "bg-slate-100 text-slate-700",
  Medium: "bg-sky-50 text-sky-700",
  High: "bg-orange-50 text-orange-700",
  Critical: "bg-red-50 text-red-700",
};

export const StatusBadge: React.FC<{ status: IssueStatus }> = ({ status }) => {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS_CLASSES[status]}`}
    >
      {status}
    </span>
  );
};

export const PriorityBadge: React.FC<{ priority: IssuePriority }> = ({ priority }) => {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${PRIORITY_CLASSES[priority]}`}
    >
      {priority}
    </span>
  );
};
