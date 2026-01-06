import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";
import { createServer } from "http";
import { ensureTablesExist } from "./db";

const app = express();
const httpServer = createServer(app);

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

// Health check endpoints - MUST be first, before any other middleware
// This ensures deployment health checks pass quickly
// Deployment checks '/' endpoint, so we need both
let appReady = false;

app.get("/health", (_req, res) => {
  res.status(200).send("OK");
});

// Temporary root handler for health check - will be overridden by serveStatic in production
app.get("/", (req, res, next) => {
  if (!appReady) {
    // During initialization, return simple 200 for health check
    res.status(200).send("Starting...");
  } else {
    // After initialization, pass to next handler (serveStatic or vite)
    next();
  }
});

app.use(
  express.json({
    limit: '50mb',
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);

app.use(express.urlencoded({ extended: false, limit: '50mb' }));

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      log(logLine);
    }
  });

  next();
});

// Start server immediately for health checks, then initialize database in background
const port = parseInt(process.env.PORT || "5000", 10);

// Start listening FIRST - this ensures health checks pass
httpServer.listen(
  {
    port,
    host: "0.0.0.0",
    reusePort: true,
  },
  () => {
    log(`serving on port ${port}`);
    
    // Initialize everything else AFTER server is listening
    initializeApp();
  },
);

async function initializeApp() {
  try {
    // Ensure database tables exist (non-blocking for server startup)
    await ensureTablesExist();
    
    await registerRoutes(httpServer, app);

    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";

      res.status(status).json({ message });
      throw err;
    });

    // importantly only setup vite in development and after
    // setting up all the other routes so the catch-all route
    // doesn't interfere with the other routes
    if (process.env.NODE_ENV === "production") {
      serveStatic(app);
    } else {
      const { setupVite } = await import("./vite");
      await setupVite(httpServer, app);
    }
    
    // Mark app as ready - root handler will now pass requests to static/vite
    appReady = true;
    log("Application fully initialized");
  } catch (error) {
    console.error("Failed to initialize application:", error);
  }
}
