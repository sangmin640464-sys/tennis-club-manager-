import * as functions from "firebase-functions";
import express, { type Request, Response, NextFunction } from "express";

// 동적 import로 server 코드 로드 (빌드 오류 우회)
let registerRoutes: any;
let ensureTablesExist: any;

const app = express();

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

// Health check endpoint
app.get("/health", (_req, res) => {
  res.status(200).send("OK");
});

app.use(
  express.json({
    limit: "50mb",
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  })
);

app.use(express.urlencoded({ extended: false, limit: "50mb" }));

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

// Initialize routes and database
(async () => {
  try {
    // 동적 import로 server 코드 로드
    const routesModule = await import("../server/routes");
    const dbModule = await import("../server/db");
    
    registerRoutes = routesModule.registerRoutes;
    ensureTablesExist = dbModule.ensureTablesExist;

    // @ts-ignore - Firebase Functions doesn't need httpServer
    await registerRoutes(null as any, app);

    // Error handler
    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";
      res.status(status).json({ message });
    });

    // Initialize database
    ensureTablesExist()
      .then(() => log("Database initialized"))
      .catch((err) => console.error("Database initialization error:", err));
  } catch (error) {
    console.error("Failed to load server modules:", error);
  }
})();

// Export Express app as Firebase Function
export const api = functions
  .region("asia-southeast1")
  .runWith({
    timeoutSeconds: 60,
    memory: "512MB",
  })
  .https.onRequest(app);
