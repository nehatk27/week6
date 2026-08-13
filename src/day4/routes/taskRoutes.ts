import { Router } from "express";

import {
  getAllTasks,
  getSingleTask,
  createTask,
  completeSingleTask,
  deleteSingleTask,
} from "../controllers/taskController";

const router = Router();

router.get("/", getAllTasks);

router.get("/:id", getSingleTask);

router.post("/", createTask);

router.patch("/:id", completeSingleTask);

router.delete("/:id", deleteSingleTask);

export default router;