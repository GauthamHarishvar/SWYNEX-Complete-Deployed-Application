import { api } from "./api";
import {
  DeleteIssueResponse,
  HealthResponse,
  Issue,
  IssueCreatePayload,
  IssueListResponse,
  IssueQueryParams,
  IssueUpdatePayload,
} from "../types/issue";

export const issueService = {
  async getHealth(): Promise<HealthResponse> {
    const response = await api.get<HealthResponse>("/health");
    return response.data;
  },

  async getIssues(params: IssueQueryParams = {}): Promise<IssueListResponse> {
    const queryParams: Record<string, string | number> = {
      page: params.page ?? 1,
      limit: params.limit ?? 10,
    };

    if (params.status) {
      queryParams.status = params.status;
    }
    if (params.category) {
      queryParams.category = params.category;
    }

    const response = await api.get<IssueListResponse>("/issues", {
      params: queryParams,
    });
    return response.data;
  },

  async getIssueById(issueId: string): Promise<Issue> {
    const response = await api.get<Issue>(`/issues/${issueId}`);
    return response.data;
  },

  async createIssue(payload: IssueCreatePayload): Promise<Issue> {
    const response = await api.post<Issue>("/issues", payload);
    return response.data;
  },

  async updateIssue(issueId: string, payload: IssueUpdatePayload): Promise<Issue> {
    const response = await api.patch<Issue>(`/issues/${issueId}`, payload);
    return response.data;
  },

  async deleteIssue(issueId: string): Promise<DeleteIssueResponse> {
    const response = await api.delete<DeleteIssueResponse>(`/issues/${issueId}`);
    return response.data;
  },
};
