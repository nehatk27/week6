import express from "express";
import helmet from "helmet";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./config/swagger";

import ticketRoutes from "./routes/ticketRoutes";
import authRoutes from "./routes/authRoutes";
import { requestId } from "./middleware/requestId";
import { logger } from "./middleware/logger";
import { notFound } from "./middleware/notFound";
import { errorHandler } from "./middleware/errorHandler";
import { checkDatabaseConnection } from "./db/database";
import { generalLimiter } from "./middleware/rateLimiter";

export const app = express();

app.use(helmet());
app.use(
  cors({
    origin: false,
  }),
);
app.use(express.json({ limit: "100kb" }));
app.use(requestId);
app.use(generalLimiter);

app.use(logger);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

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
app.use("/auth", authRoutes);
app.use(notFound);
app.use(errorHandler);
