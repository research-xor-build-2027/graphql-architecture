import { GraphQLScalarType, Kind } from "graphql";
import type {
} from "@/generated/prisma/client";
import { prisma } from "@/app/lib/prisma";

const MAX_LIMIT = 200;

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
    services: () => prisma.zenhubIssue.findMany({ orderBy: { number: "asc" } }),
  },

  Mutation: {
    createZenhubIssue: (
      _: unknown,
      { input }: { input: { number: number; title: string; state: string; id: string; estimate?: number} },
    ) => prisma.zenhubIssue.create({ data: input }),
  },

  Service: {
    deployments: (number: number, { limit }: { limit?: number }) =>
      prisma.zenhubIssue.findMany({
        where: { number: number },
        orderBy: { createdAt: "desc" },
        take: clampLimit(limit),
      }),
  },

  Environment: {

  },
};
