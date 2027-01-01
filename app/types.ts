import { FormikProps } from "formik";

export interface ZenhubIssue {
  id: string;
  number: number;
  title: string;
  state: string;
  estimate: { value: number } | null;
  pullRequest: boolean;
  createdAt: string;
  closedAt: string;
  updatedAt: string;
  body: string;
  issueType: string;
  seededEntry: boolean;
}

export interface WorkspaceResponse {
  data?: {
    workspace: {
      name: string;
    };
  };
  errors?: Array<{ message: string }>;
}

export interface ZenHubResponse {
  name?: string;
  data?: {
    searchClosedIssues: {
      totalCount: number,
      nodes: ZenhubIssue[];
      pageInfo: {
        hasNextPage: boolean;
        endCursor: string | null;
      };
    };
  };
  errors?: Array<{ message: string }>;
}

export interface ZenhubIssueCreated {
  zenhubIssueCreated: ZenhubIssue;
}
type IssueFormValues = {
  number: number;
  title: string;
  state: string;
  estimate: number;
};
export interface PageProps {
  issues: ZenhubIssue[]
  formik: FormikProps<IssueFormValues>
  zenhubIssueCreated?: ZenhubIssue
  loading: boolean
}

export interface CreateZenhubIssueInput {
  number: number;
  title: string;
  state: string;
  estimate?: number | null;
}
