require("dotenv").config();

const express = require("express");
const cors = require("cors");

const pool = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const settingsRoutes = require("./routes/settingsRoutes");
const imageRoutes = require("./routes/imageRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const auditRoutes = require("./routes/auditRoutes");


const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

app.disable("x-powered-by");

// ==================================================
// CORS CONFIGURATION
// ==================================================

const allowedOrigins = [
  "http://localhost:4200",
  "https://adamhome.netlify.app",
  ...(process.env.FRONTEND_URL || "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean),
];

app.use(
  cors({
    origin: (origin, callback) => {
      const isNetlifyPreview =
        /^https:\/\/[a-z0-9-]+--adamhome\.netlify\.app$/.test(
          origin || ""
        );

      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        isNetlifyPreview
      ) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

app.use(
  express.json({
    limit: "1mb",
  }),
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  }),
);

// ==================================================
// HEALTH CHECK
// ==================================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Adam Home API is running",
  });
});

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.json({
      success: true,
      server: "online",
      database: "connected",
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      server: "online",
      database: "disconnected",
    });
  }
});

// ==================================================
// API ROUTES
// ==================================================

app.use("/auth", authRoutes);

app.use("/products", productRoutes);

app.use("/categories", categoryRoutes);

app.use("/settings", settingsRoutes);

app.use("/images", imageRoutes);

app.use("/dashboard", dashboardRoutes);

app.use("/admin/audit-logs", auditRoutes);
// ==================================================
// ERROR HANDLING
// ==================================================

app.use(notFound);

app.use(errorHandler);

// ==================================================
// START SERVER
// ==================================================

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Adam Home API running on port ${PORT}`);
});

async function shutdown() {
  console.log("Shutting down server...");

  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
