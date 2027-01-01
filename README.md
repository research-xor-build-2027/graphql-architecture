# GraphQL Architecture

A full-stack data pipeline and visualization platform powered by Zenhub production data. The ingestion layer uses cursor-based API pagination to reliably fetch and build the dataset, while the backend exposes safeguarded query endpoints that clamp result sizes to ensure optimal performance. On the API layer, GraphQL Queries, Mutations, and Subscriptions were implemented to establish a clear separation of concerns between reading data, mutating server state, and streaming real-time updates to the frontend dashboard.

<img width="1314" height="1020" alt="Screenshot 2026-12-01 at 7 13 14 PM" src="https://github.com/user-attachments/assets/dba3b1ba-5bba-4521-8c1b-84cb110daa3e" />

### Backend

The GraphQL API (GraphQL Yoga + Prisma on SQLite) is served from `app/api/graphql/route.ts` at `/api/graphql`. In development, open that URL in a browser for GraphiQL.

| Operation | Field | Purpose |
| --- | --- | --- |
| Query | `readZenhubIssue` | Read issues (result size is clamped) |
| Mutation | `createZenhubIssue(input)` | Create a new issue |
| Subscription | `zenhubIssueCreated` | Stream newly created issues to the dashboard |

- Schema: `app/lib/graphql/typeDefs.ts` · resolvers: `app/lib/graphql/resolvers.ts`
- Database models: `prisma/schema.prisma` · Prisma config: `prisma.config.ts`
- Ingestion / seed script: `prisma/seed.ts`
- Frontend client (Apollo Client): `app/lib/apollo-client.ts`

### Getting Started

1. Install dependencies (this also runs `prisma generate`):

   ```bash
   npm install
   ```

2. Create `.env`, run migrations, and seed the database:

   ```bash
   npm run setup
   ```

   `npm run setup` copies `.env.example` to `.env` (if it doesn't exist yet), then runs `db:migrate` and `db:seed`. Seeding pulls live data from Zenhub, so add these to `.env` first:

   | Variable | Description |
   | --- | --- |
   | `DATABASE_URL` | SQLite database path (defaults to `file:./dev.db`) |
   | `ZENHUB_API_TOKEN` | Zenhub API token |
   | `ZENHUB_WORKSPACE_ID` | Zenhub workspace to ingest |
   | `ZENHUB_PUBLIC_LINK` | Zenhub public link |
   | `NEXT_PUBLIC_GRAPHQL_URL` | Optional; GraphQL endpoint for the client (defaults to `/api/graphql`) |

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) to see the dashboard, or [http://localhost:3000/api/graphql](http://localhost:3000/api/graphql) for GraphiQL.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run setup` | Create `.env`, migrate, and seed |
| `npm run db:migrate` | Run Prisma migrations and regenerate the client |
| `npm run db:seed` | Seed the database from Zenhub |
| `npm run db:studio` | Open Prisma Studio |
| `npm run lint` / `npm run lint-fix` | Lint / auto-fix |

### Infrastructure Choices
- Bottleneck: scheduling library was chosen because it is declarative, predictable and powerful. Used to rate-limit Zenhub API calls during ingestion.
- Next: Production-ready React framework with routing, server-side rendering and API routes built in.
- Typescript: Type safety and maintainability. Catches errors at compile time, improves tooling and refactoring, and makes the codebase self-documenting.
- Prisma: Type-safe database queries, a declarative schema, and automated migrations for TypeScript and Node.js applications.
- GraphQL Yoga: Spec-compliant GraphQL server with built-in GraphiQL and subscription support, mounted as a Next.js route handler.
- Apollo Client: Caching GraphQL client for queries, mutations, and live subscriptions on the frontend.
