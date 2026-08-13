import fs from "node:fs/promises";

export interface Task {
  id: number;
  title: string;
  completed: boolean;
}

const FILE_PATH = "./tasks.json";

export async function readTasks(): Promise<Task[]> {
  try {
    const data = await fs.readFile(FILE_PATH, "utf-8");

    return JSON.parse(data) as Task[];
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return [];
    }
    throw error;
  }
}

export async function saveTasks(tasks: Task[]): Promise<void> {
  const data = JSON.stringify(tasks, null, 2);
  await fs.writeFile(FILE_PATH, data, "utf-8");
}
