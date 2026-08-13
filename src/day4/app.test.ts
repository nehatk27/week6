import http from "node:http";
import fs from "node:fs/promises";

import { app } from "./app";

const FILE_PATH = "./tasks.json";

let serverInstance: http.Server | undefined;
let baseUrl = "";

async function makeRequest(
  method: string,
  url: string,
  body?: unknown,
): Promise<{ status: number; data: any }> {
  const options: RequestInit = {
    method,
    headers: body
      ? {
          "Content-Type": "application/json",
        }
      : undefined,
    body: body ? JSON.stringify(body) : undefined,
  };

  const response = await fetch(`${baseUrl}${url}`, options);

  const text = await response.text();

  return {
    status: response.status,
    data: text ? JSON.parse(text) : {},
  };
}

describe("Day 4: Express Task API Integration Tests", () => {
  beforeAll((done) => {
    serverInstance = app.listen(0, () => {
      const address = serverInstance?.address();

      if (address && typeof address !== "string") {
        baseUrl = `http://localhost:${address.port}`;
      }

      done();
    });
  });

  afterAll((done) => {
    if (serverInstance) {
      serverInstance.close(done);
    } else {
      done();
    }
  });

  beforeEach(async () => {
    try {
      await fs.unlink(FILE_PATH);
    } catch {
    }
  });

  test("GET /health should return status UP", async () => {
    const res = await makeRequest("GET", "/health");

    expect(res.status).toBe(200);
    expect(res.data).toEqual({
      status: "UP",
    });
  });

  test("GET /tasks should return an empty array initially", async () => {
    const res = await makeRequest("GET", "/tasks");

    expect(res.status).toBe(200);
    expect(res.data).toEqual([]);
  });

  test("POST /tasks should return 400 if title is invalid", async () => {
    const res = await makeRequest("POST", "/tasks", {
      title: "   ",
    });

    expect(res.status).toBe(400);
    expect(res.data.error).toContain("Title is required");
  });

  test("POST /tasks should create a new task", async () => {
    const res = await makeRequest("POST", "/tasks", {
      title: "Learn Express",
    });

    expect(res.status).toBe(201);

    expect(res.data).toMatchObject({
      id: 1,
      title: "Learn Express",
      completed: false,
    });
  });

  test("GET /tasks/:id should return a task", async () => {
    await makeRequest("POST", "/tasks", {
      title: "Test task",
    });

    const res = await makeRequest("GET", "/tasks/1");

    expect(res.status).toBe(200);

    expect(res.data).toMatchObject({
      id: 1,
      title: "Test task",
      completed: false,
    });
  });

  test("GET /tasks/:id should return 404 for non-existent task", async () => {
    const res = await makeRequest("GET", "/tasks/999");

    expect(res.status).toBe(404);

    expect(res.data.error).toContain("Task with ID 999 not found");
  });

  test("GET /tasks/:id should return 400 for invalid ID", async () => {
    const res = await makeRequest("GET", "/tasks/abc");

    expect(res.status).toBe(400);

    expect(res.data.error).toBe("Invalid Task ID format");
  });

  test("PATCH /tasks/:id should complete a task", async () => {
    await makeRequest("POST", "/tasks", {
      title: "Complete this task",
    });

    const res = await makeRequest("PATCH", "/tasks/1");

    expect(res.status).toBe(200);

    expect(res.data.task).toMatchObject({
      id: 1,
      title: "Complete this task",
      completed: true,
    });
  });

  test("PATCH /tasks/:id should return 404 for non-existent task", async () => {
    const res = await makeRequest("PATCH", "/tasks/999");

    expect(res.status).toBe(404);

    expect(res.data.error).toContain("Task with ID 999 not found");
  });

  test("DELETE /tasks/:id should delete a task", async () => {
    await makeRequest("POST", "/tasks", {
      title: "Delete this task",
    });

    const res = await makeRequest("DELETE", "/tasks/1");

    expect(res.status).toBe(200);

    expect(res.data.message).toBe("Task with ID 1 deleted successfully");
  });

  test("DELETE /tasks/:id should return 404 for non-existent task", async () => {
    const res = await makeRequest("DELETE", "/tasks/999");

    expect(res.status).toBe(404);

    expect(res.data.error).toContain("Task with ID 999 not found");
  });

  test("unknown route should return 404", async () => {
    const res = await makeRequest("GET", "/something-that-does-not-exist");

    expect(res.status).toBe(404);

    expect(res.data.statusCode).toBe(404);
  });
});
