import "dotenv/config";

async function main() {
  const args = process.argv.slice(2);
  console.log("Hello from my-script.ts");
  console.log("Args:", args);
}

const ZENHUB_PUBLIC_LINK = process.env.ZENHUB_PUBLIC_LINK;
const API_TOKEN = process.env.ZENHUB_API_TOKEN;
const WORKSPACE_TOKEN = process.env.ZENHUB_WORKSPACE_ID

interface ZenhubIssue {
  id: string;
  number: number;
  title: string;
  state: string;
  estimate: { value: number } | null;
}

interface WorkspaceIssuesResponse {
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

async function fetchWorkspaceIssues(workspaceId: string, afterCursor?: string) {
  if (!API_TOKEN) {
    throw new Error('Missing API_TOKEN environment variable');
  }

  const query = `
    query GetWorkspaceIssues($workspaceId: ID!, $after: String) {
      workspace(id: $workspaceId) {
        name
        issues(first: 50, after: $after) {
          nodes {
            id
            number
            title
            state
            estimate {
              value
            }
          }
          pageInfo {
            hasNextPage
            endCursor
          }
        }
      }
    }
  `;
  if (ZENHUB_PUBLIC_LINK) {
    const response = await fetch(ZENHUB_PUBLIC_LINK, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_TOKEN}`,
      },
      body: JSON.stringify({
        query,
        variables: {
          workspaceId,
          after: afterCursor ?? null,
        },
      }),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
  
    const result: WorkspaceIssuesResponse = await response.json();
  
    if (result.errors) {
      throw new Error(`GraphQL Errors: ${JSON.stringify(result.errors)}`);
    }
  
    return result.data?.workspace;
  }
}

(async () => {
  if (WORKSPACE_TOKEN) {
    const workspace = await fetchWorkspaceIssues(WORKSPACE_TOKEN);
    console.table(workspace?.issues.nodes);
  }
})();