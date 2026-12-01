export interface ZenhubIssue {
  id: string;
  number: number;
  title: string;
  state: string;
  estimate: { value: number } | null;
}

export interface WorkspaceIssuesResponse {
  data?: {
    workspace: {
      name: string;
      issues: {
        nodes: ZenhubIssue[];
        pageInfo: {
          hasNextPage: boolean;
          endCursor: string | null;
        };
      };
    };
  };
  errors?: Array<{ message: string }>;
}