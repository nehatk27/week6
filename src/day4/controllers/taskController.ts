import type { Request, Response } from "express";

import {
  addTask,
  listTasks,
  getTaskById,
  completeTask,
  deleteTask,
} from "../services/taskServices";

export async function getAllTasks(req: Request, res: Response): Promise<void> {
  const tasks = await listTasks("all");
  res.status(200).json(tasks);
}

export async function getSingleTask(
  req: Request,
  res: Response,
): Promise<void> {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({
      error: "Invalid Task ID format",
      statusCode: 400,
    });
    return;
  }

  const task = await getTaskById(id);
  res.status(200).json(task);
}

export async function createTask(req: Request, res: Response): Promise<void> {
  const { title } = req.body;

  if (typeof title !== "string" || title.trim() === "") {
    res.status(400).json({
      error: "Validation failed: Title is required and must be a string",
      statusCode: 400,
    });
    return;
  }

  const newTask = await addTask(title.trim());
  res.status(201).json(newTask);
}

export async function completeSingleTask(
  req: Request,
  res: Response,
): Promise<void> {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({
      error: "Invalid Task ID format",
      statusCode: 400,
    });
    return;
  }

  const task = await completeTask(id);
  res.status(200).json({
    message: `Task with ID ${id} completed`,
    task,
  });
}

export async function deleteSingleTask(
  req: Request,
  res: Response,
): Promise<void> {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({
      error: "Invalid Task ID format",
      statusCode: 400,
    });
    return;
  }

  await deleteTask(id);
  res.status(200).json({
    message: `Task with ID ${id} deleted successfully`,
  });
}
