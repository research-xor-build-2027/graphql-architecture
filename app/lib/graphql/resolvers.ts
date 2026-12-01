import { GraphQLScalarType, Kind } from "graphql";
import type {
} from "@/generated/prisma/client";
import { prisma } from "@/app/lib/prisma";

const MAX_LIMIT = 200;
const codeOk = "200"
const codeCreated = "201"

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
    readZenhubIssue: async () => {
      const issues = await prisma.zenhubIssue.findMany({ orderBy: { number: "asc" }, take: clampLimit(10) });
      return { issues, code: codeOk, message: "OK" };
    },
  },
  Mutation: {
    createZenhubIssue: async (
      _: unknown,
      { input }: { input: { id: string, number: number, title: string, state: string, 
        createdAt: string, closedAt: string, updatedAt: string, body: string, issueType: string,
        pullRequest: boolean, estimate?: number } },
    ) => {
      await prisma.zenhubIssue.create({ data: input });
      return { code: codeCreated, message: "Zenhub issue successfully created" };
    },
  },
};
