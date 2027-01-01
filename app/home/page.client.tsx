'use client'

import HomeUI from "./page.client.ui";
import { gql, TypedDocumentNode } from '@apollo/client';
import { useMutation, useQuery, useSubscription } from "@apollo/client/react";
import { CreateZenhubIssueInput, ZenhubIssue, ZenhubIssueCreated } from "../types";
import { useFormik } from "formik";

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
  type CreateZenhubIssueData = {
    createZenhubIssue: {
      code: string;
      message: string;
    };
  };

  type CreateZenhubIssueVars = {
    input: CreateZenhubIssueInput;
  };
 const CREATE_ISSUE: TypedDocumentNode<
    CreateZenhubIssueData,
    CreateZenhubIssueVars
  > = gql`
    mutation CreateZenhubIssue($input: CreateZenhubIssueInput!) {
      createZenhubIssue(input: $input) {
        code
        message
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
  const [createZenhubIssue, { loading: loading_create, error: error_create }] = useMutation(CREATE_ISSUE);
  
  const formik = useFormik({
    initialValues: {
      number: 0,
      title: "",
      state: "OPEN",
      estimate: 0,
    },
    onSubmit: async (values, { resetForm }) => {
      try {
        await createZenhubIssue({
          variables: {
            input: {
              number: Number(values.number),
              title: values.title,
              state: values.state,
              estimate: values.estimate ? Number(values.estimate) : null,
            },
          },
        });

        resetForm();
      } catch (err) {
        console.error("Failed to create issue:", err);
      }
    },
  });
  if (loading || loading_read || loading_create) return <p>Loading...</p>;
  const { issues } = (data_read as { readZenhubIssue: { issues: ZenhubIssue[] } }).readZenhubIssue;

  return (
    <HomeUI
      issues ={issues}
      formik={formik}
      loading={loading_create}
      zenhubIssueCreated={data?.zenhubIssueCreated}
    />
  );
}
