import { GraphQLScalarType, Kind } from "graphql";
import type {
  Deployment,
  DeploymentStatus,
  Environment,
  Service,
  Tier,
} from "@/generated/prisma/client";
import { prisma } from "@/app/lib/prisma";

const MAX_LIMIT = 200;
const TERMINAL_STATUSES: DeploymentStatus[] = ["SUCCEEDED", "FAILED", "ROLLED_BACK"];

const clampLimit = (limit?: number | null) =>
  Math.min(Math.max(limit ?? 20, 1), MAX_LIMIT);

const DateTime = new GraphQLScalarType<Date, string>({
  name: "DateTime",
  description: "ISO-8601 date-time string",
  serialize: (value) => (value instanceof Date ? value : new Date(value as string)).toISOString(),
  parseValue: (value) => new Date(value as string),
  parseLiteral: (ast) => {
    if (ast.kind !== Kind.STRING) throw new TypeError("DateTime must be a string");
    return new Date(ast.value);
  },
});

export const resolvers = {
  DateTime,

  Query: {
    services: () => prisma.service.findMany({ orderBy: { name: "asc" } }),
    service: (_: unknown, { id }: { id: string }) =>
      prisma.service.findUnique({ where: { id } }),
    environments: () => prisma.environment.findMany({ orderBy: { name: "asc" } }),
    environment: (_: unknown, { id }: { id: string }) =>
      prisma.environment.findUnique({ where: { id } }),
    deployments: (
      _: unknown,
      args: {
        filter?: { serviceId?: string; environmentId?: string; status?: DeploymentStatus } | null;
        limit?: number;
      },
    ) =>
      prisma.deployment.findMany({
        where: {
          serviceId: args.filter?.serviceId ?? undefined,
          environmentId: args.filter?.environmentId ?? undefined,
          status: args.filter?.status ?? undefined,
        },
        orderBy: { createdAt: "desc" },
        take: clampLimit(args.limit),
      }),
    deployment: (_: unknown, { id }: { id: string }) =>
      prisma.deployment.findUnique({ where: { id } }),
  },

  Mutation: {
    createService: (
      _: unknown,
      { input }: { input: { name: string; ownerTeam: string; description?: string; repoUrl?: string } },
    ) => prisma.service.create({ data: input }),
    deleteService: async (_: unknown, { id }: { id: string }) => {
      const { count } = await prisma.service.deleteMany({ where: { id } });
      return count > 0;
    },
    createEnvironment: (
      _: unknown,
      { input }: { input: { name: string; region: string; tier: Tier } },
    ) => prisma.environment.create({ data: input }),
    createDeployment: (
      _: unknown,
      { input }: { input: { serviceId: string; environmentId: string; version: string } },
    ) => prisma.deployment.create({ data: input }),
    updateDeploymentStatus: (
      _: unknown,
      { id, status }: { id: string; status: DeploymentStatus },
    ) =>
      prisma.deployment.update({
        where: { id },
        data: {
          status,
          finishedAt: TERMINAL_STATUSES.includes(status) ? new Date() : null,
        },
      }),
  },

  Service: {
    deployments: (service: Service, { limit }: { limit?: number }) =>
      prisma.deployment.findMany({
        where: { serviceId: service.id },
        orderBy: { createdAt: "desc" },
        take: clampLimit(limit),
      }),
    latestDeployment: (service: Service, { environmentId }: { environmentId: string }) =>
      prisma.deployment.findFirst({
        where: { serviceId: service.id, environmentId },
        orderBy: { createdAt: "desc" },
      }),
  },

  Environment: {
    deployments: (environment: Environment, { limit }: { limit?: number }) =>
      prisma.deployment.findMany({
        where: { environmentId: environment.id },
        orderBy: { createdAt: "desc" },
        take: clampLimit(limit),
      }),
  },

  Deployment: {
    service: (deployment: Deployment) =>
      prisma.service.findUniqueOrThrow({ where: { id: deployment.serviceId } }),
    environment: (deployment: Deployment) =>
      prisma.environment.findUniqueOrThrow({ where: { id: deployment.environmentId } }),
  },
};
