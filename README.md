Seeded with Zenhub production dataset (from RoadFlex). The backend exposes the data through query endpoints that clamp result sizes to a safe maximum, and the frontend consumes and visualizes it.

<img width="1314" height="1020" alt="Screenshot 2026-12-01 at 7 13 14 PM" src="https://github.com/user-attachments/assets/dba3b1ba-5bba-4521-8c1b-84cb110daa3e" />

### Backend

The GraphQL API (GraphQL Yoga + Prisma on SQLite) is served from `app/api/graphql/route.ts` at `/api/graphql`. In development, open that URL in a browser for GraphiQL.

- Schema: `app/lib/graphql/typeDefs.ts` · resolvers: `app/lib/graphql/resolvers.ts`
- Database models: `prisma/schema.prisma` · Prisma config: `prisma.config.ts`

First-time setup:

```bash
cp .env
npm install          # also runs `prisma generate`
npm run my-script
```

### Getting Started

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Infrastructure Choices
- Bottleneck: scheduling library was chosen because it is declarative, predictable and powerful.
- Next: Production-ready React framework with routing, server-side rendering and API routes built in.
- Typescript: Type safety and maintainability. Catches errors at compile time, improves tooling and refactoring, and makes the codebase self-documenting.
- Prisma: Type-safe database queries, a declarative schema, and automated migrations for TypeScript and Node.js applications.
