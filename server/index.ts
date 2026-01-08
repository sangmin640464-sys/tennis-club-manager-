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

// Health check endpoint - MUST be first, before any other middleware
app.get("/health", (_req, res) => {
  res.status(200).send("OK");
});

app.use(
  express.json({
    limit: '100mb',
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);

app.use(express.urlencoded({ extended: false, limit: '100mb' }));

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

// Initialize and start the server
(async () => {
  // Register API routes FIRST (synchronously before listening)
  await registerRoutes(httpServer, app);

  // Error handler
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  const port = parseInt(process.env.PORT || "3001", 10);
  
  // Setup static serving or vite
  if (process.env.NODE_ENV === "production") {
    serveStatic(app);
  } else {
    const { setupVite } = await import("./vite");
    await setupVite(httpServer, app);
  }
  
  // Start listening
  httpServer.listen(
    port,
    "0.0.0.0",
    async () => {
      console.log(`================================================`);
      console.log(`✅ 서버가 아주 건강하게 돌아가고 있습니다!`);
      console.log(`🏠 주소: http://localhost:${port}`);
      console.log(`💾 데이터 파일: data/database.json`);
      console.log(`🚫 이제 5000번 포트 에러는 나지 않습니다.`);
      console.log(`🔄 파일 변경 시 자동 새로고침됩니다!`);
      console.log(`================================================`);
      
      // 브라우저 자동 열기
      try {
        const { exec } = await import("child_process");
        const { promisify } = await import("util");
        const execAsync = promisify(exec);
        const url = `http://localhost:${port}`;
        
        // Windows에서 브라우저 열기
        if (process.platform === "win32") {
          execAsync(`start ${url}`).catch(() => {
            // 실패해도 계속 진행
          });
        } else if (process.platform === "darwin") {
          execAsync(`open ${url}`).catch(() => {});
        } else {
          execAsync(`xdg-open ${url}`).catch(() => {});
        }
      } catch (error) {
        // 브라우저 열기 실패해도 서버는 계속 실행
        console.log("브라우저를 자동으로 열 수 없습니다. 수동으로 열어주세요.");
      }
      
      // Initialize database in background AFTER server is listening
      ensureTablesExist()
        .then(() => log("Database file verified"))
        .catch((err) => console.error("Database initialization error:", err));
    },
  );
})();
