import express from "express";
import cors from "cors";
import morgan from "morgan";
import compression from "compression";
import helmet from "helmet";
import bodyParser from "body-parser";
import "dotenv/config.js";

import config from "./config/environment.js";
import {
  errorHandler,
  notFoundHandler,
  requestLogger,
  rateLimiter,
  sanitizeInput,
} from "./middlewares/index.js";

// Import routes
import downloadRoutes from "./routes/download.js";
import infoRoutes from "./routes/info.js";
import extractorRoutes from "./routes/extractor.js";
import playlistRoutes from "./routes/playlist.js";
import systemRoutes from "./routes/system.js";

/**
 * Initialize Express App
 */
const app = express();

/**
 * Security Middleware
 */
app.use(helmet());

/**
 * Compression Middleware
 */
app.use(compression());

/**
 * CORS Middleware
 */
app.use(
  cors({
    origin: "*",
  }),
);

/**
 * Logging Middleware
 */
app.use(morgan(config.logLevel));
app.use(requestLogger);

/**
 * Body Parser Middleware
 */
app.use(bodyParser.json({ limit: "10mb" }));
app.use(bodyParser.urlencoded({ limit: "10mb", extended: true }));

/**
 * Input Sanitization
 */
app.use(sanitizeInput);

/**
 * Rate Limiting
 */
app.use("/api/", rateLimiter(60000, 100)); // 100 requests per minute

/**
 * API Routes
 */
app.use("/api/download", downloadRoutes);
app.use("/api/info", infoRoutes);
app.use("/api/extractors", extractorRoutes);
app.use("/api/playlist", playlistRoutes);
app.use("/api", systemRoutes);

/**
 * Root endpoint
 */
app.post("/", (req, res) => {
  res.json({
    success: true,
    message: "yt-dlp API Server",
    version: "1.0.0",
    documentation: "/api/docs",
    endpoints: {
      download: "/api/download",
      info: "/api/info",
      extractors: "/api/extractors",
      playlist: "/api/playlist",
      health: "/api/health",
      status: "/api/status",
      capabilities: "/api/capabilities",
    },
  });
});

/**
 * Health check endpoint
 */
app.post("/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

/**
 * 404 Handler
 */
app.use(notFoundHandler);

/**
 * Global Error Handler
 */
app.use(errorHandler);

/**
 * Start Server
 */
const PORT = config.port;
app.listen(PORT, () => {
  console.log(`✅ yt-dlp API Server running on http://localhost:${PORT}`);
  console.log(`📚 Environment: ${config.env}`);
  console.log(`🔒 CORS Origins: ${config.corsOptions.origin.join(", ")}`);
  console.log(`📁 Download Directory: ${config.downloadDir}`);
  console.log(`\n📖 API Documentation:`);
  console.log(`   POST /                       - API information`);
  console.log(`   POST /health                 - Health check`);
  console.log(`   POST /api/download           - Start download`);
  console.log(`   POST /api/download/list      - List downloads`);
  console.log(`   POST /api/download/:id       - Download status`);
  console.log(`   POST /api/info               - Video information`);
  console.log(`   POST /api/extractors         - List extractors`);
  console.log(`   POST /api/playlist/info      - Playlist information`);
  console.log(`   POST /api/status             - Server status\n`);
});

export default app;
