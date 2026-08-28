import express from "express";
import ticketRoutes from "./routes/ticketRoutes";
import authRoutes from "./routes/authRoutes";
import { logger } from "./middleware/logger";
import { notFound } from "./middleware/notFound";
import { errorHandler } from "./middleware/errorHandler";
import { checkDatabaseConnection } from "./db/database";

export const app = express();
app.use(express.json());
app.use(logger);

app.get("/health", async (_req, res) => {
  try {
    await checkDatabaseConnection();

    res.status(200).json({
      status: "UP",
      database: "UP",
    });
  } catch (error) {
    res.status(503).json({
      status: "DOWN",
      database: "DOWN",
    });
  }
});

app.use(ticketRoutes);
app.use("/auth",authRoutes);
app.use(notFound);
app.use(errorHandler);
