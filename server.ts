import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

// Routes
import roomTypeRoutes from "./server/routes/roomTypeRoutes.js";
import roomRoutes from "./server/routes/roomRoutes.js";
import bookingRoutes from "./server/routes/bookingRoutes.js";
import dashboardRoutes from "./server/routes/dashboardRoutes.js";
import { errorHandler } from "./server/middleware/errorHandler.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());
  
  // Serve uploaded files
  app.use("/uploads", express.static(path.join(__dirname, "uploads")));

  // API Routes
  app.get("/api/health", (req, res) => res.json({ status: "ok" }));
  app.use("/api/room-types", roomTypeRoutes);
  app.use("/api/rooms", roomRoutes);
  app.use("/api/bookings", bookingRoutes);
  app.use("/api/dashboard", dashboardRoutes);

  // API 404 handler - catch all remaining /api requests
  app.use("/api", (req, res) => {
    res.status(404).json({ message: `API route not found: ${req.method} ${req.originalUrl}` });
  });

  // Error Handler
  app.use(errorHandler);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
