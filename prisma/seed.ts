import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./dev.db" }),
});

async function main() {
  await prisma.deployment.deleteMany();
  await prisma.service.deleteMany();
  await prisma.environment.deleteMany();

  const [dev, staging, prod] = await Promise.all([
    prisma.environment.create({ data: { name: "dev", region: "us-east-1", tier: "DEVELOPMENT" } }),
    prisma.environment.create({ data: { name: "staging", region: "us-east-1", tier: "STAGING" } }),
    prisma.environment.create({ data: { name: "production", region: "us-west-2", tier: "PRODUCTION" } }),
  ]);

  const [api, web] = await Promise.all([
    prisma.service.create({
      data: { name: "api-gateway", ownerTeam: "platform", description: "Public API entrypoint" },
    }),
    prisma.service.create({
      data: { name: "web-frontend", ownerTeam: "web", description: "Customer-facing web app" },
    }),
  ]);

  const now = Date.now();
  const minutesAgo = (m: number) => new Date(now - m * 60_000);

  await prisma.deployment.createMany({
    data: [
      { serviceId: api.id, environmentId: dev.id, version: "1.4.0", status: "SUCCEEDED", createdAt: minutesAgo(300), finishedAt: minutesAgo(295) },
      { serviceId: api.id, environmentId: staging.id, version: "1.4.0", status: "SUCCEEDED", createdAt: minutesAgo(200), finishedAt: minutesAgo(194) },
      { serviceId: api.id, environmentId: prod.id, version: "1.4.0", status: "IN_PROGRESS", createdAt: minutesAgo(10) },
      { serviceId: web.id, environmentId: staging.id, version: "2.0.1", status: "FAILED", createdAt: minutesAgo(90), finishedAt: minutesAgo(85) },
      { serviceId: web.id, environmentId: prod.id, version: "2.0.0", status: "SUCCEEDED", createdAt: minutesAgo(1440), finishedAt: minutesAgo(1432) },
    ],
  });

  console.log("Seeded 3 environments, 2 services, 5 deployments.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
