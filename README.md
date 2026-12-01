Seeded with production ZenHub data from RoadFlex. The backend exposes the data through query endpoints that clamp result sizes to a safe maximum, and the frontend consumes and visualizes it.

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

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

### Infrastructure Choices
- Bottleneck: scheduling library was chosen because it is declarative, predictable and powerful. 
