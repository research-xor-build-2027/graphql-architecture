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
    pullRequest: Boolean
    createdAt: DateTime
    closedAt: DateTime
    updatedAt: DateTime
    body: String
    issueType: String
    workSpaceId: String
    seededData: Boolean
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

  type Subscription {
    zenhubIssueCreated: ZenHubIssue
  }
`;
