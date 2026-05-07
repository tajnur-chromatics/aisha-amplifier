import { setupServer } from "msw/node";
import { handlers } from "./handlers";

/**
 * MSW server instance for Vitest.
 *
 * Started/stopped in vitest.setup.ts.
 * Override handlers per-test using:
 *
 *   import { server } from "@/testing/msw/server";
 *   server.use(http.get("/api/foo", () => HttpResponse.error()));
 */
export const server = setupServer(...handlers);
