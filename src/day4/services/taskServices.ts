import {
  readTasks,
  saveTasks,
  type Task,
} from "../repositories/taskRepositories";

export async function addTask(title: string): Promise<Task> {
  const existingTasks = await readTasks();

  const maxId = existingTasks.length
    ? Math.max(...existingTasks.map((task) => task.id))
    : 0;
  const taskId = maxId + 1;

  const newTask: Task = {
    id: taskId,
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
    return tasks.filter((task) => task.completed);
  }

  if (filter === "pending") {
    return tasks.filter((task) => !task.completed);
  }
  return tasks;
}

export async function getTaskById(id: number): Promise<Task> {
  const tasks = await readTasks();
  const task = tasks.find((task) => task.id === id);
  if (!task) {
    throw new Error(`Task with ID ${id} not found`);
  }
  return task;
}

export async function completeTask(id: number): Promise<Task> {
  const tasks = await readTasks();
  const task = tasks.find((task) => task.id === id);
  if (!task) {
    throw new Error(`Task with ID ${id} not found`);
  }
  task.completed = true;
  await saveTasks(tasks);
  return task;
}

export async function deleteTask(id: number): Promise<void> {
  const tasks = await readTasks();
  const exists = tasks.some((task) => task.id === id);
  if (!exists) {
    throw new Error(`Task with ID ${id} not found`);
  }
  const updatedTasks = tasks.filter((task) => task.id !== id);
  await saveTasks(updatedTasks);
}
