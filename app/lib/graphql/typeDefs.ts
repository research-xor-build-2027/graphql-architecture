export const typeDefs = /* GraphQL */ `
  scalar DateTime

  input CreateZenhubIssueInput {
    number: number
    title: string
    state: string
    id: string
    estimate: number
  }

  type CreateZenhubIssueOutput {
    code
    message
  }

  type Mutation {
    createZenhubIssue(input: CreateZenhubIssueInput!): CreateZenhubIssueOutput
  }
`;
