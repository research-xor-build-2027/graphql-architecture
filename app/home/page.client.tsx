'use client'

import HomeUI from "./page.client.ui";
import { gql } from '@apollo/client';
import { useQuery, useSubscription } from "@apollo/client/react";
import { ZenhubIssue, ZenhubIssueCreated } from "../types";

const READ_ISSUES = gql`
    query {
      readZenhubIssue {
        code
        message
        issues { 
          id
          number
          title
          state
          estimate
          pullRequest
          workSpaceId
          issueType
          createdAt
          updatedAt
          body
          issueType
          seededData
        }
      }
    }
  `;

const ZENHUB_ISSUE_CREATED = gql`
  subscription onZenhubIssueCreated {
    zenhubIssueCreated {
      number
      title
      state
      id
      estimate
      pullRequest
      createdAt
      closedAt
      updatedAt
      body
      issueType
      workSpaceId
      seededData
    }
  }
`;

export default function HomeClient() {
  const { data: data_read , loading: loading_read} = useQuery(READ_ISSUES);
  const { data, loading } = useSubscription<ZenhubIssueCreated>(ZENHUB_ISSUE_CREATED);

  if (loading || loading_read) return <p>Loading...</p>;
  
  const { issues } = (data_read as { readZenhubIssue: { issues: ZenhubIssue[] } }).readZenhubIssue;

  return (
    <HomeUI
      issues ={issues}
      zenhubIssueCreated={data?.zenhubIssueCreated}
    />
  );
}
