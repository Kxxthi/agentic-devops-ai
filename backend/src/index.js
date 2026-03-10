require("dotenv").config();

const express = require("express");
const http = require("http");
const rateLimit = require("express-rate-limit");
const { connect: connectDB } = require("./config/db");

// Import middleware
const { 
  securityMiddleware, 
  corsMiddleware, 
  requestSizeLimiter 
} = require("./middlewares/security.middleware");
const { loggerMiddleware: requestLogger } = require("./middlewares/logger.middleware");
const auth = require("./middlewares/auth.middleware");
const { errorHandler } = require("./middlewares/error.middleware");
const config = require("./config");

// Import routes
const analyzeRoute = require("./routes/analyze.route");
const historyRoute = require("./routes/history.route");
const ciRoute = require("./routes/ci.route");
const chatRoute = require("./routes/chat.route");
const webhookRoute = require("./routes/webhook.route");
const metricsRoute = require("./routes/metrics.route");
const automationRoute = require("./routes/automation.route");
const pipelineRoute = require("./routes/pipeline.route");

// Import new routes (from feature implementation)
const authRoute = require("./routes/auth.route");
const organizationRoute = require("./routes/organization.route");
const ciStatusRoute = require("./routes/ciStatus.route");
const memoryRoute = require("./routes/memory.route");
const auditRoute = require("./routes/audit.route");
const healthRoute = require("./routes/health.route");

// Import services
const websocketService = require("./services/websocket.service");
const monitoringService = require("./services/monitoring.service");

const app = express();
const server = http.createServer(app);

// ============================================
// SECURITY MIDDLEWARE (First in chain)
// ============================================

// Apply security headers
app.use(securityMiddleware);

// Apply CORS configuration
app.use(corsMiddleware);

// Request size limiting
app.use(requestSizeLimiter);

// ============================================
// BODY PARSERS
// ============================================

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ============================================
// REQUEST LOGGING
// ============================================

app.use(requestLogger);

// ============================================
// TRUST PROXY & RATE LIMITING
// ============================================

app.set("trust proxy", 1);

// Global rate limiter
const globalLimiter = rateLimit({
  windowMs: config.rateLimit?.windowMs || 15 * 60 * 1000,
  max: config.rateLimit?.maxRequests || 100,
  message: { 
    success: false, 
    error: { 
      code: "RATE_LIMIT_EXCEEDED", 
      message: "Too many requests, please try again later." 
    } 
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiting to all API routes
app.use("/api", globalLimiter);

// ============================================
// AUTHENTICATION
// ============================================

// Apply authentication middleware to all API routes
app.use("/api", auth);

// ============================================
// HEALTH CHECK ENDPOINTS (No auth required)
// ============================================

app.get("/health", (req, res) => {
  res.json({ 
    status: "OK", 
    service: "Agentic DevOps AI",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: process.env.npm_package_version || "1.0.0"
  });
});

app.get("/health/ready", async (req, res) => {
  try {
    const mongoose = require("mongoose");
    const state = mongoose.connection.readyState;
    if (state === 1) {
      res.json({ status: "READY", database: "connected" });
    } else {
      res.status(503).json({ status: "NOT_READY", database: "disconnected" });
    }
  } catch (error) {
    res.status(503).json({ status: "NOT_READY", error: error.message });
  }
});

app.get("/health/live", (req, res) => {
  res.json({ status: "ALIVE" });
});

// ============================================
// API ROUTES
// ============================================

// Core API routes
app.use("/api", analyzeRoute);
app.use("/api", historyRoute);
app.use("/api", ciRoute);
app.use("/api", chatRoute);

// New webhook routes
app.use("/api", webhookRoute);

// New metrics routes
app.use("/api", metricsRoute);

// Automation routes
app.use("/api", automationRoute);

// Pipeline routes
app.use("/api", pipelineRoute);

// New routes from feature implementation
app.use("/api/auth", authRoute);
app.use("/api/organization", organizationRoute);
app.use("/api/ci-status", ciStatusRoute);
app.use("/api/memory", memoryRoute);
app.use("/api/audit", auditRoute);
app.use("/api", healthRoute);

// ============================================
// 404 HANDLER
// ============================================

app.use((req, res, next) => {
  res.status(404).json({ 
    success: false,
    error: { 
      code: "NOT_FOUND", 
      message: `Route ${req.originalUrl} not found` 
    }
  });
});

// ============================================
// GLOBAL ERROR HANDLER
// ============================================

// Express error handler
app.use(errorHandler);

// ============================================
// PROCESS EVENT HANDLERS
// ============================================

process.on("unhandledRejection", (err) => {
  console.error("❌ Unhandled Rejection:", err.message);
  console.error(err.stack);
  if (config.nodeEnv === "production") {
    process.exit(1);
  }
});

process.on("uncaughtException", (err) => {
  console.error("❌ Uncaught Exception:", err.message);
  console.error(err.stack);
  process.exit(1);
});

// ============================================
// START SERVER
// ============================================

const PORT = config.port || process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Try to connect to database (optional - server can start without it)
    try {
      await connectDB();
    } catch (dbError) {
      console.warn("⚠️ MongoDB not available - running in demo mode:", dbError.message);
    }
    
    // Initialize WebSocket server
    websocketService.initialize(server);
    console.log("🔌 WebSocket server initialized");
    
    // Start continuous monitoring
    if (config.features?.metricsEnabled) {
      monitoringService.startMonitoring(60000);
      console.log("📊 System monitoring started");
    }
    
    // Start HTTP server (skip during tests)
    if (process.env.NODE_ENV !== "test") {
      server.listen(PORT, () => {
        console.log(`🚀 Backend running on port ${PORT}`);
        console.log(`📊 Health check: http://localhost:${PORT}/health`);
        console.log(`🔌 WebSocket: ws://localhost:${PORT}`);
        console.log(`🔒 Environment: ${config.nodeEnv || "development"}`);
      });
    }

    
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

if (process.env.NODE_ENV !== "test") {
  startServer();
}

module.exports = app;
