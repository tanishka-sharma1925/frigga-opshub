
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

import serviceRoutes from "./routes/serviceRoutes.js";
import incidentRoutes from "./routes/incidentRoutes.js";
import deploymentRoutes from "./routes/deploymentRoutes.js";
import alertRoutes from "./routes/alertRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import authRoutes from "./routes/authRoutes.js";

dotenv.config();

// Fail fast on missing required environment variables.
const requiredEnvVars = ["JWT_SECRET", "MONGO_URI"];
const missingEnvVars = requiredEnvVars.filter((name) => !process.env[name]);

if (missingEnvVars.length > 0) {
  console.error(
    "Startup aborted: missing required environment variables:",
    missingEnvVars.join(", ")
  );
  process.exit(1);
}

const app = express();

// Middleware
const allowedOrigins = [
  "http://localhost:5173",
  process.env.CLIENT_URL
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  }
}));

app.use(express.json());

// Existing API routes
app.use("/api/services", serviceRoutes);
app.use("/api/incidents", incidentRoutes);
app.use("/api/deployments", deploymentRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/auth", authRoutes);

// Welcome API
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Frigga OpsHub API"
  });
});

// Health API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "healthy",
    service: "Frigga OpsHub Backend",
    timestamp: new Date()
  });
});

// Start server after database connection
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(
        `Frigga OpsHub server running on port ${PORT}`
      );
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
