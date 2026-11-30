import { createYoga } from "graphql-yoga";
import { schema } from "@/app/lib/graphql/schema";

const yoga = createYoga({
  schema,
  graphqlEndpoint: "/api/graphql",
  // Serves GraphiQL on GET /api/graphql in the browser (dev only).
  graphiql: process.env.NODE_ENV !== "production",
  fetchAPI: { Response },
});

const handleRequest = (request: Request) => yoga.handleRequest(request, {});

export {
  handleRequest as GET,
  handleRequest as POST,
  handleRequest as OPTIONS,
};
