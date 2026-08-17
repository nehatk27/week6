import http from "node:http";
import fs from "node:fs/promises";

import { app } from "../app";

const FILE_PATH = "./tickets.json";

let serverInstance: http.Server | undefined;
let baseUrl = "";

async function makeRequest(
  method: string,
  url: string,
  body?: unknown,
): Promise<{ status: number; data: any }> {
  const response = await fetch(`${baseUrl}${url}`, {
    method,
    headers: body
      ? {
          "Content-Type": "application/json",
        }
      : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();

  return {
    status: response.status,
    data: text ? JSON.parse(text) : {},
  };
}

describe("Day 5: Ticket API", () => {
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
    } catch {}
  });

  test("GET /health should return status UP", async () => {
    const res = await makeRequest("GET", "/health");

    expect(res.status).toBe(200);
    expect(res.data).toEqual({
      status: "UP",
    });
  });

  test("GET /tickets should return an empty array initially", async () => {
    const res = await makeRequest("GET", "/tickets");

    expect(res.status).toBe(200);
    expect(res.data).toEqual([]);
  });

  test("POST /tickets should return 400 if title is invalid", async () => {
    const res = await makeRequest("POST", "/tickets", {
      title: "   ",
      description: "Cannot login",
      priority: "high",
    });

    expect(res.status).toBe(400);
    expect(res.data.error).toBe("Validation failed");
  });

  test("POST /tickets should create a new ticket", async () => {
    const res = await makeRequest("POST", "/tickets", {
      title: "Can't login",
      description: "Can't login to the website",
      priority: "medium",
    });

    expect(res.status).toBe(201);

    expect(res.data).toMatchObject({
      id: 1,
      title: "Can't login",
      description: "Can't login to the website",
      priority: "medium",
      status: "open",
    });
  });

  test("GET /tickets/:id should return a ticket", async () => {
    await makeRequest("POST", "/tickets", {
      title: "Test ticket",
      description: "Test description",
      priority: "medium",
    });

    const res = await makeRequest("GET", "/tickets/1");

    expect(res.status).toBe(200);

    expect(res.data).toMatchObject({
      id: 1,
      title: "Test ticket",
      description: "Test description",
      priority: "medium",
      status: "open",
    });
  });

  test("GET /tickets/:id should return 404 for non-existent ticket", async () => {
    const res = await makeRequest("GET", "/tickets/999");

    expect(res.status).toBe(404);

    expect(res.data.error).toContain("Ticket with ID 999 not found");
  });

  test("GET /tickets/:id should return 400 for invalid ID", async () => {
    const res = await makeRequest("GET", "/tickets/abc");

    expect(res.status).toBe(400);

    expect(res.data.error).toBe("Validation failed");
  });

  test("PATCH /tickets/:id/status should update ticket status", async () => {
    await makeRequest("POST", "/tickets", {
      title: "Update status",
      description: "Test status update",
      priority: "medium",
    });

    const res = await makeRequest("PATCH", "/tickets/1/status", {
      status: "resolved",
    });

    expect(res.status).toBe(200);

    expect(res.data).toMatchObject({
      id: 1,
      status: "resolved",
    });
  });

  test("PATCH /tickets/:id/status should return 404 for non-existent ticket", async () => {
    const res = await makeRequest("PATCH", "/tickets/999/status", {
      status: "resolved",
    });

    expect(res.status).toBe(404);

    expect(res.data.error).toContain("Ticket with ID 999 not found");
  });

  test("PATCH /tickets/:id/assign should assign a ticket", async () => {
    await makeRequest("POST", "/tickets", {
      title: "Assign ticket",
      description: "Test assignment",
      priority: "medium",
    });

    const res = await makeRequest("PATCH", "/tickets/1/assign", {
      assignee: "Neha",
    });

    expect(res.status).toBe(200);

    expect(res.data).toMatchObject({
      id: 1,
      assignee: "Neha",
    });
  });

  test("PATCH /tickets/:id/assign should return 404 for non-existent ticket", async () => {
    const res = await makeRequest("PATCH", "/tickets/999/assign", {
      assignee: "Neha",
    });

    expect(res.status).toBe(404);

    expect(res.data.error).toContain("Ticket with ID 999 not found");
  });

  test("DELETE /tickets/:id should delete a ticket", async () => {
    await makeRequest("POST", "/tickets", {
      title: "Delete this ticket",
      description: "Test deletion",
      priority: "medium",
    });

    const res = await makeRequest("DELETE", "/tickets/1");

    expect(res.status).toBe(200);

    expect(res.data.message).toBe("Ticket with ID 1 deleted successfully");
  });

  test("DELETE /tickets/:id should return 404 for non-existent ticket", async () => {
    const res = await makeRequest("DELETE", "/tickets/999");

    expect(res.status).toBe(404);

    expect(res.data.error).toContain("Ticket with ID 999 not found");
  });

  test("unknown route should return 404", async () => {
    const res = await makeRequest("GET", "/something-that-does-not-exist");

    expect(res.status).toBe(404);

    expect(res.data.statusCode).toBe(404);
  });
});
