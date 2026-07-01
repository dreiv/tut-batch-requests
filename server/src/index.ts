import express, { Request, Response } from "express";

const app = express();
const PORT = 3000;

app.use(express.json());

// ---------------------------------------------------------
// Mock Data & Service Layer
// ---------------------------------------------------------
const db = {
  users: [
    { id: 1, name: "Alice" },
    { id: 2, name: "Bob" },
  ],
  posts: [{ id: 101, title: "Learning Node" }],
  comments: [{ id: 501, text: "Great post!" }],
};

// Abstraction: Isolate the business logic from the HTTP transport layer.
// This allows both individual endpoints and the batch endpoint to call the same logic.
const services: Record<string, () => any> = {
  "/users": () => db.users,
  "/posts": () => db.posts,
  "/comments": () => db.comments,
};

// ---------------------------------------------------------
// API Router Setup
// ---------------------------------------------------------
const apiRouter = express.Router();

// Individual Endpoints
apiRouter.get("/users", (req: Request, res: Response) =>
  res.json(services["/users"]()),
);
apiRouter.get("/posts", (req: Request, res: Response) =>
  res.json(services["/posts"]()),
);
apiRouter.get("/comments", (req: Request, res: Response) =>
  res.json(services["/comments"]()),
);

// Batch Endpoint
apiRouter.post("/batch", async (req: Request, res: Response) => {
  const { requests } = req.body;

  if (!Array.isArray(requests)) {
    res.status(400).json({ error: "Invalid batch payload format." });
    return;
  }

  // Process requests concurrently.
  // In a real app, you might wrap this in a single DB transaction.
  const results = await Promise.all(
    requests.map(async (reqItem: { endpoint: string }) => {
      const serviceFn = services[reqItem.endpoint];

      if (serviceFn) {
        try {
          const data = await serviceFn();
          return { endpoint: reqItem.endpoint, status: 200, data };
        } catch (error) {
          return {
            endpoint: reqItem.endpoint,
            status: 500,
            error: "Internal Error",
          };
        }
      }

      return { endpoint: reqItem.endpoint, status: 404, error: "Not Found" };
    }),
  );

  res.json({ results });
});

// Mount the router
app.use("/api", apiRouter);

app.listen(PORT, () => {
  console.log(`Async Logging Learning API running at http://localhost:${PORT}`);
});
