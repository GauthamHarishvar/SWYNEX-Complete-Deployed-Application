export const ISSUE_CATEGORIES = [
  "Electrical",
  "Plumbing",
  "Infrastructure",
  "Laboratory Equipment",
  "Classroom Equipment",
  "Hostel",
  "Cleaning",
  "Other",
] as const;

export const ISSUE_PRIORITIES = [
  "Low",
  "Medium",
  "High",
  "Critical",
] as const;

export const ISSUE_STATUSES = [
  "Submitted",
  "Acknowledged",
  "Assigned",
  "In Progress",
  "Resolved",
  "Closed",
  "Rejected",
] as const;

export type IssueCategory = (typeof ISSUE_CATEGORIES)[number];
export type IssuePriority = (typeof ISSUE_PRIORITIES)[number];
export type IssueStatus = (typeof ISSUE_STATUSES)[number];

export interface Issue {
  _id: string;
  issue_number: string;
  title: string;
  description: string;
  category: IssueCategory;
  location: string;
  reported_by: string;
  priority: IssuePriority;
  status: IssueStatus;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
}

export interface IssueCreatePayload {
  title: string;
  description: string;
  category: IssueCategory;
  location: string;
  reported_by: string;
  priority: IssuePriority;
  assigned_to?: string | null;
}

export interface IssueUpdatePayload {
  title?: string;
  description?: string;
  category?: IssueCategory;
  location?: string;
  priority?: IssuePriority;
  status?: IssueStatus;
  assigned_to?: string | null;
}

export interface IssueListResponse {
  items: Issue[];
  total: number;
  page: number;
  limit: number;
}

export interface IssueQueryParams {
  page?: number;
  limit?: number;
  status?: IssueStatus | "";
  category?: IssueCategory | "";
}

export interface DeleteIssueResponse {
  message: string;
  id: string;
}

export interface HealthResponse {
  status: string;
  database: string;
}
