import { readTasks } from "./storage";
import { saveTasks } from "./storage";
import { Task } from "./storage";

export async function addTask(title: string) {
  const existingTasks = await readTasks();

  const maxId = existingTasks.length
    ? Math.max(...existingTasks.map((t) => t.id))
    : 0;
  const taskID = maxId + 1; // If there are tasks, find the highest id and add 1. Otherwise, start at 1.

  const newTask: Task = {
    id: taskID,
    title,
    completed: false,
  };

  await saveTasks([...existingTasks, newTask]);
  return newTask;
}

export async function listTasks(
  filter: "all" | "completed" | "pending" = "all",
): Promise<Task[]> {
  const tasks = await readTasks();

  if (filter === "completed") {
    return tasks.filter((task) => task.completed === true);
  }

  if (filter === "pending") {
    return tasks.filter((task) => task.completed === false);
  }
  return tasks;
}

export async function completeTask(id: number): Promise<void> {
  const tasks = await readTasks();

  const task = tasks.find((t) => t.id === id);

  if (!task) {
    throw new Error(`Task with ID ${id} not found`);
  }

  task.completed = true;
  await saveTasks(tasks);
}

export async function deleteTask(id: number): Promise<void> {
  const tasks = await readTasks();

  const exists = tasks.some((t) => t.id === id);

  if (!exists) {
    throw new Error(`Task with ID ${id} not found`);
  }
  const updatedTasks = tasks.filter((t) => t.id !== id);

  await saveTasks(updatedTasks);
}
