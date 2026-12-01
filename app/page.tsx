import { graphql } from "graphql";
import { schema } from "@/app/lib/graphql/schema";
import HomeUI from "./page.ui";

const READ_ISSUES = /* GraphQL */ `
    query {
      readZenhubIssue {
        code
        message
        issues { id number title state estimate }
      }
    }
  `;

type IssueType = { id: string; number: number; title: string; state: string; estimate: number | null };

export default async function Home() {
  const result = await graphql({ schema, source: READ_ISSUES });
  if (result.errors) throw new Error(result.errors[0].message);
  const { issues } = (result.data as { readZenhubIssue: { issues: IssueType[] } }).readZenhubIssue;
  
  return (
    <HomeUI
      issues ={issues}
    />
  );
}
