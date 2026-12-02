import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client";

import { WorkspaceResponse, ZenhubIssue, ZenHubResponse } from "@/app/types";
import "dotenv/config";
import Bottleneck from "bottleneck";

const ZENHUB_PUBLIC_LINK = process.env.ZENHUB_PUBLIC_LINK;
const API_TOKEN = process.env.ZENHUB_API_TOKEN;
const WORKSPACE_TOKEN = process.env.ZENHUB_WORKSPACE_ID
const MAX_ENTRIES = 800

const Prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./dev.db" }),
});

interface ApiError extends Error {
  status?: number;
  response?: {
    status?: number;
  };
}

const limiter = new Bottleneck({
  maxConcurrent: 5,
  minTime: 100,
  reservoir: 1000,
  reservoirRefreshAmount: 60,
  reservoirRefreshInterval: 60 * 1000,
});
limiter.on("failed", async (error: ApiError, jobInfo) => {
  if (error?.status === 429 && jobInfo.retryCount < 3) {
    // Wait 10 seconds before retrying if processing time is temporarily exhausted
    return 10000;
  }
});

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchZenhubIssues(identifier: string, afterCursor?: string) {
  if (!API_TOKEN) {
    throw new Error('Missing API_TOKEN environment variable');
  }

  const query = `
    query Workspace($workspaceId: ID!) {
      workspace(id: $workspaceId) {
        name
      }
    }
  `;

  const query_closed = `
    query SearchClosedIssues(
      $workspaceId: ID!
      $repositoryIds: [ID!]
      $after: String
    ) {
      searchClosedIssues(
        workspaceId: $workspaceId
        filters: { repositoryIds: $repositoryIds }
        first: 50
        after: $after
      ) {
        totalCount
        nodes {
          id
          number
          title
          state
          estimate {
            value
          }
          pullRequest
          createdAt
          closedAt
          updatedAt
          body
          issueType
        }
        pageInfo {
          endCursor
          hasNextPage
        }
      }
    }`

  if (ZENHUB_PUBLIC_LINK) {
    const workspace_response = await fetch(ZENHUB_PUBLIC_LINK, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_TOKEN}`,
      },
      body: JSON.stringify({
        query: query,
        variables: {
          workspaceId: identifier,
        },
      }),
    });
    const workspace_result: WorkspaceResponse = await workspace_response.json();

    const response = await fetch(ZENHUB_PUBLIC_LINK, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_TOKEN}`,
      },
      body: JSON.stringify({
        query: query_closed,
        variables: {
          workspaceId: identifier,
          repositoryIds: ["Z2lkOi8vcmFwdG9yL1JlcG9zaXRvcnkvMTMzMDkwMzIw"],
          after: afterCursor ?? null,
        },
      }),
    });
    if (!response.ok) {
      throw new Error(`Zenhub API HTTP error with status: ${response.status}`);
    }
  
    let result: ZenHubResponse = await response.json();
    result = {...result, 
      name: workspace_result?.data?.workspace?.name
    }
  
    if (result.errors) {
      throw new Error(`GraphQL error with ${JSON.stringify(result.errors)}`);
    }
  
    return result
  }
}

async function main() {
  await Prisma.zenhubIssue.deleteMany();
  await Prisma.workSpace.deleteMany();

  if (WORKSPACE_TOKEN) {
    let hasNextPage = true
    let after: string | undefined = undefined;
    const entries: ZenhubIssue[] = []
    while(hasNextPage && entries.length < MAX_ENTRIES) {
      const response = await limiter.schedule(() => fetchZenhubIssues(WORKSPACE_TOKEN, after));
      await delay(10);
      const workspace_name  = await Prisma.workSpace.findFirst({
        where: {
          name: response?.name,
        },
      })
      if (!workspace_name && response?.name) {
        await Prisma.workSpace.create({
          data: {
            name: response?.name,
          },
        })
      }
      if (response) {
        const connection = response?.data?.searchClosedIssues?.nodes;
        if (connection) {
          entries.push(...connection);
        }
      }

      hasNextPage = response?.data?.searchClosedIssues?.pageInfo?.hasNextPage ? response?.data?.searchClosedIssues?.pageInfo?.hasNextPage : false
      after = response?.data?.searchClosedIssues?.pageInfo?.endCursor ? response?.data?.searchClosedIssues?.pageInfo?.endCursor : undefined
    }
    if (entries) {
      const workspace_name  = await Prisma.workSpace.findFirst({})
      await Prisma.zenhubIssue.createMany({
        data: entries.map((entry) => ({
          ...entry,
          estimate: entry?.estimate ? entry?.estimate?.value : -1,
          workSpaceId: workspace_name?.id,
          issueType: typeof entry?.issueType === "string" ? entry?.issueType : null,
          seededEntry: true,
        })),
      })
      console.log("Workspace name", workspace_name)
      const all_issues = await Prisma.zenhubIssue.findMany();
      console.log("The number of issues fetched", all_issues.length)
    }
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => Prisma.$disconnect());
