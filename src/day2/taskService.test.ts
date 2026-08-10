import { addTask, listTasks, completeTask, deleteTask } from "./taskService";
import fs from "node:fs/promises";

const FILE_PATH = "./tasks.json";

describe("Task Manager Service Tests", () => {
  beforeEach(async () => {
    try {
      await fs.unlink(FILE_PATH); // deletes tasks.json if it exists
    } catch {}
  });

  test("should return an empty array if tasks.json does not exist yet", async () => {
    const tasks = await listTasks("all");
    expect(tasks).toEqual([]);
  });

  test("should successfully add a new task and generate an ID", async () => {
    const task = await addTask("Buy books");
    expect(task.title).toBe("Buy books");
    expect(task.completed).toBe(false);
    expect(task.id).toBe(1);
  });

  test("should filter tasks by pending or completed status", async () => {
    const task1 = await addTask("Complete HTML");
    const task2 = await addTask("Compplete CSS");
    await completeTask(1);
    const completedTasks = await listTasks("completed");

    expect(completedTasks.length).toBe(1);
  });

  test("should throw an error while trying to complete a non- existent ID", async () => {
    await expect(completeTask(999)).rejects.toThrow(
      "Task with ID 999 not found",
    );
  });

  test("should throw an error when trying to delete a non-existent ID", async () => {
    await expect(deleteTask(404)).rejects.toThrow(`Task with ID 404 not found`);
  });
});
