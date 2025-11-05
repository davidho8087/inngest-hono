import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { serve as inngestServe } from "inngest/hono";
import { inngest } from "./inngest/client.js";
import { scheduledGreeting } from "./inngest/functions.js";

const app = new Hono();

// Basic route
app.get("/", (c) => {
  return c.json({
    message: "Hello Hono with Inngest!",
    endpoints: {
      inngest: "/api/inngest",
    },
  });
});

// Inngest endpoint - handles function registration and execution
app.on(
  ["GET", "POST", "PUT"],
  "/api/inngest",
  inngestServe({
    client: inngest,
    functions: [scheduledGreeting],
  })
);

// Start server on port 3300
const port = 3300;
console.log(`Server is running on http://localhost:${port}`);

serve({
  fetch: app.fetch,
  port,
});
