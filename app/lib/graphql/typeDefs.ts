export const typeDefs = /* GraphQL */ `
  scalar DateTime

  input CreateZenhubIssueInput {
    number: Int!
    title: String!
    state: String!
    estimate: Int
  }

  type CreateZenhubIssueOutput {
    code: String
    message: String
  }

  type ZenHubIssue {
    number: Int
    title: String
    state: String
    id: ID
    estimate: Int
    pullRequest: boolean
    createdAt: ISO8601DateTime
    closedAt: ISO8601DateTime
    updatedAt: ISO8601DateTime
    body: String
    issueType: String
    workSpaceId: String
  }

  type ReadZenhubIssueOutput {
    issues: [ZenHubIssue]
    code: String
    message: String
  }

  type Query {
    readZenhubIssue: ReadZenhubIssueOutput
  }

  type Mutation {
    createZenhubIssue(input: CreateZenhubIssueInput!): CreateZenhubIssueOutput
  }
`;
