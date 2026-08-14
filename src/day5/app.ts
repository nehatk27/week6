import express from "express";
import ticketRoutes from "./routes/ticketRoutes";
import { logger } from "./middleware/logger";
import { notFound } from "./middleware/notFound";
import { errorHandler } from "./middleware/errorHandler";

export const app = express();
app.use(express.json());
app.use(logger);

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "UP",
  });
});

app.use(ticketRoutes);
app.use(notFound);
app.use(errorHandler);
