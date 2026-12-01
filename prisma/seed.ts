import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client";

import { WorkspaceIssuesResponse, ZenhubIssue } from "@/app/types";
import "dotenv/config";
import Bottleneck from "bottleneck";


const ZENHUB_PUBLIC_LINK = process.env.ZENHUB_PUBLIC_LINK;
const API_TOKEN = process.env.ZENHUB_API_TOKEN;
const WORKSPACE_TOKEN = process.env.ZENHUB_WORKSPACE_ID

const Prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./dev.db" }),
});

const limiter = new Bottleneck({
  maxConcurrent: 3,
  minTime: 5,
  reservoir: 80,
  reservoirRefreshAmount: 80,
  reservoirRefreshInterval: 60_000,
});

async function fetchWorkspaceIssues(workspaceId: string, afterCursor?: string) {
  if (!API_TOKEN) {
    throw new Error('Missing API_TOKEN environment variable');
  }

  const query = `
    query workspaceIssues($workspaceId: ID!, $after: String) {
      workspace(id: $workspaceId) {
        name
        issues(first: 50, after: $after) {
          totalCount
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
        query: query,
        variables: {
          workspaceId,
          after: afterCursor ?? null,
        },
      }),
    });
    if (!response.ok) {
      throw new Error(`Zenhub API HTTP error with status: ${response.status}`);
    }
  
    const result: WorkspaceIssuesResponse = await response.json();
  
    if (result.errors) {
      throw new Error(`GraphQL error with ${JSON.stringify(result.errors)}`);
    }
  
    return result.data?.workspace;
  }
}

async function main() {
  await Prisma.zenhubIssue.deleteMany();
  await Prisma.workSpace.deleteMany();

  if (WORKSPACE_TOKEN) {
    let hasNextPage = true
    let after: string | undefined = undefined;
    const entries: ZenhubIssue[] = []
    while(hasNextPage) {
      const response = await limiter.schedule(() => fetchWorkspaceIssues(WORKSPACE_TOKEN, after));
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
        const connection = response.issues;
        entries.push(...connection.nodes);
      }

      hasNextPage = response?.issues?.pageInfo?.hasNextPage ? response?.issues?.pageInfo?.hasNextPage : false
      after = response?.issues?.pageInfo?.endCursor ? response?.issues?.pageInfo?.endCursor : undefined
    }
    if (entries) {
      const workspace_name  = await Prisma.workSpace.findFirst({})
      await Prisma.zenhubIssue.createMany({
        data: entries.map((entry) => ({
          ...entry,
          estimate: entry?.estimate ? entry?.estimate?.value : -1,
          workSpaceId: workspace_name?.id
        })),
      })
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
