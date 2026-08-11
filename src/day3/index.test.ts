import http from "node:http";
import { addTask } from "../day2/taskService";
import fs from "node:fs/promises";
import { server } from "./index";

const FILE_PATH = "./tasks.json";

let baseUrl = "";

async function makeRequest(
  method: string,
  url: string,
  body?: any,
): Promise<{ status: number; data: any }> {
  return new Promise((resolve) => {
    const options: RequestInit = {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    };

    fetch(`${baseUrl}${url}`, options)
      .then(async (res) => {
        const text = await res.text();
        resolve({
          status: res.status,
          data: text ? JSON.parse(text) : {},
        });
      })
      .catch(() => {
        resolve({ status: 500, data: { error: "Server connection failed" } });
      });
  });
}

describe("Day3 : HTTP API server integration tests", () => {
  let serverInstance: http.Server | undefined;

  beforeAll((done) => {
    serverInstance = server.listen(0, () => {
      const address = serverInstance?.address();
      if (address && typeof address !== "string") {
        baseUrl = `http://localhost:${address.port}`; // Capture the random free port assigned by system (e.g., http://localhost:52841)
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
    } catch {}
  });

  test("GET /tasks should retrun an empty array initially", async () => {
    const res = await makeRequest("GET", "/tasks");
    expect(res.status).toBe(200);
    expect(res.data).toEqual([]);
  });

  test("POST /tasks should return 400 if title is missing", async () => {
    const res = await makeRequest("POST", "/tasks", { title: "" });
    expect(res.status).toBe(400);
    expect(res.data.error).toContain("Validation failed");
  });

  test("POST /tasks should return 201 and create a task successfully", async () => {
    const res = await makeRequest("POST", "/tasks", { title: "Test Task" });
    expect(res.status).toBe(201);
    expect(res.data.title).toMatch("Test Task");
  });

  test("GET /tasks/999 should return 404 for non-existent IDs", async () => {
    const res = await makeRequest("GET", "/tasks/999");
    expect(res.status).toBe(404);
  });

  test("PATCH /tasks/:id should complete an item successfully", async () => {
    await addTask("Verify updating tasks via API");
    const res = await makeRequest("PATCH", "/tasks/1");
    expect(res.status).toBe(200);
    expect(res.data.message).toContain("completed");
  });

  test("DELETE /tasks/:id should remove an item successfully", async () => {
    await addTask("Verify destroying tasks via API");
    const res = await makeRequest("DELETE", "/tasks/1");
    expect(res.status).toBe(200);
    expect(res.data.message).toContain("deleted successfully");
  });
});
