import express from "express";
import taskRouter from "./routes/taskRoutes";
import { logger } from "./middleware/logger";
import { notFound } from "./middleware/notFound";
import { errorHandler } from "./middleware/errorHandler";

const app = express();

app.use(express.json());
app.use(logger);

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "UP",
  });
});
app.use("/tasks", taskRouter);

app.use(notFound);
app.use(errorHandler);

export { app };
