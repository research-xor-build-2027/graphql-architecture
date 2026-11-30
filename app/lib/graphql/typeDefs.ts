export const typeDefs = /* GraphQL */ `
  scalar DateTime

  enum Tier {
    DEVELOPMENT
    STAGING
    PRODUCTION
  }

  enum DeploymentStatus {
    PENDING
    IN_PROGRESS
    SUCCEEDED
    FAILED
    ROLLED_BACK
  }

  type Service {
    id: ID!
    name: String!
    description: String
    repoUrl: String
    ownerTeam: String!
    createdAt: DateTime!
    deployments(limit: Int = 20): [Deployment!]!
    latestDeployment(environmentId: ID!): Deployment
  }

  type Environment {
    id: ID!
    name: String!
    region: String!
    tier: Tier!
    createdAt: DateTime!
    deployments(limit: Int = 20): [Deployment!]!
  }

  type Deployment {
    id: ID!
    version: String!
    status: DeploymentStatus!
    createdAt: DateTime!
    finishedAt: DateTime
    service: Service!
    environment: Environment!
  }

  input DeploymentFilter {
    serviceId: ID
    environmentId: ID
    status: DeploymentStatus
  }

  type Query {
    services: [Service!]!
    service(id: ID!): Service
    environments: [Environment!]!
    environment(id: ID!): Environment
    deployments(filter: DeploymentFilter, limit: Int = 50): [Deployment!]!
    deployment(id: ID!): Deployment
  }

  input CreateServiceInput {
    name: String!
    ownerTeam: String!
    description: String
    repoUrl: String
  }

  input CreateEnvironmentInput {
    name: String!
    region: String!
    tier: Tier!
  }

  input CreateDeploymentInput {
    serviceId: ID!
    environmentId: ID!
    version: String!
  }

  type Mutation {
    createService(input: CreateServiceInput!): Service!
    deleteService(id: ID!): Boolean!
    createEnvironment(input: CreateEnvironmentInput!): Environment!
    createDeployment(input: CreateDeploymentInput!): Deployment!
    updateDeploymentStatus(id: ID!, status: DeploymentStatus!): Deployment!
  }
`;
