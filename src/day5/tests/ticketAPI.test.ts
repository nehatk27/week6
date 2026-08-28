import http from "node:http";
import { app } from "../app";
import { resetTestDatabase } from "./testUtils";
import prismaTest from "../db/prismaTest";

import * as ticketRepository from "../repositories/ticketRepository";

let serverInstance: http.Server | undefined;
let baseUrl = "";

async function makeRequest(
  method: string,
  url: string,
  body?: unknown,
  token?: string,
): Promise<{ status: number; data: any }> {
  const headers: Record<string, string> = {};

  if (body) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${baseUrl}${url}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();

  return {
    status: response.status,
    data: text ? JSON.parse(text) : {},
  };
}

async function loginAndGetToken(): Promise<string> {
  const res = await makeRequest("POST", "/auth/login", {
    email: "maya@test.com",
    password: "TestPassword123",
  });

  expect(res.status).toBe(200);

  return res.data.token;
}

describe("Day 5: Ticket API", () => {
  beforeEach(async () => {
    await resetTestDatabase();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  beforeAll((done) => {
    serverInstance = app.listen(0, () => {
      const address = serverInstance?.address();

      if (address && typeof address !== "string") {
        baseUrl = `http://localhost:${address.port}`;
      }

      done();
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      if (serverInstance) {
        serverInstance.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      } else {
        resolve();
      }
    });

    await prismaTest.$disconnect();
  });

  test("GET /health should return status UP", async () => {
    const res = await makeRequest("GET", "/health");

    expect(res.status).toBe(200);
    expect(res.data).toEqual({
      status: "UP",
      database: "UP",
    });
  });

  test("GET /tickets should return tickets", async () => {
    const token = await loginAndGetToken();

    const res = await makeRequest("GET", "/tickets", undefined, token);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.data.data)).toBe(true);
    expect(res.data.pagination).toMatchObject({
      page: 1,
      pageSize: 10,
    });

    expect(typeof res.data.pagination.total).toBe("number");
    expect(typeof res.data.pagination.totalPages).toBe("number");
  });

  test("POST /tickets should return 400 if title is invalid", async () => {
    const token = await loginAndGetToken();

    const res = await makeRequest(
      "POST",
      "/tickets",
      {
        customer_id: 1,
        category_id: 1,
        title: "   ",
        description: "Cannot login",
        priority: "high",
      },
      token,
    );

    expect(res.status).toBe(400);
    expect(res.data.error).toBe("Validation failed");
  });

  test("POST /tickets should create a new ticket", async () => {
    const token = await loginAndGetToken();

    const res = await makeRequest(
      "POST",
      "/tickets",
      {
        customer_id: 1,
        category_id: 1,
        title: "API test ticket",
        description: "Testing ticket creation",
        priority: "medium",
      },
      token,
    );

    expect(res.status).toBe(201);

    expect(res.data).toMatchObject({
      title: "API test ticket",
      description: "Testing ticket creation",
      priority: "medium",
      status: "open",
    });

    expect(res.data.id).toBeGreaterThan(0);
  });

  test("GET /tickets/:id should return a ticket", async () => {
    const token = await loginAndGetToken();

    const created = await makeRequest(
      "POST",
      "/tickets",
      {
        customer_id: 1,
        category_id: 1,
        title: "GET test ticket",
        description: "Testing get ticket",
        priority: "medium",
      },
      token,
    );

    const res = await makeRequest(
      "GET",
      `/tickets/${created.data.id}`,
      undefined,
      token,
    );

    expect(res.status).toBe(200);

    expect(res.data).toMatchObject({
      id: created.data.id,
      title: "GET test ticket",
      description: "Testing get ticket",
      priority: "medium",
      status: "open",
    });
  });

  test("GET /tickets/:id should return 404 for non-existent ticket", async () => {
    const token = await loginAndGetToken();

    const res = await makeRequest("GET", "/tickets/99999", undefined, token);

    expect(res.status).toBe(404);
    expect(res.data.error).toContain("Ticket with ID 99999 not found");
  });

  test("GET /tickets/:id should return 400 for invalid ID", async () => {
    const token = await loginAndGetToken();

    const res = await makeRequest("GET", "/tickets/abc", undefined, token);

    expect(res.status).toBe(400);
    expect(res.data.error).toBe("Validation failed");
  });

  test("PATCH /tickets/:id/status should update ticket status", async () => {
    const token = await loginAndGetToken();

    const created = await makeRequest(
      "POST",
      "/tickets",
      {
        customer_id: 1,
        category_id: 1,
        title: "Status test ticket",
        description: "Testing status update",
        priority: "medium",
      },
      token,
    );

    const res = await makeRequest(
      "PATCH",
      `/tickets/${created.data.id}/status`,
      {
        status: "resolved",
      },
      token,
    );

    expect(res.status).toBe(200);

    expect(res.data).toMatchObject({
      id: created.data.id,
      status: "resolved",
    });
  });

  test("PATCH /tickets/:id/status should return 404 for non-existent ticket", async () => {
    const token = await loginAndGetToken();

    const res = await makeRequest(
      "PATCH",
      "/tickets/99999/status",
      {
        status: "resolved",
      },
      token,
    );

    expect(res.status).toBe(404);

    expect(res.data.error).toContain("Ticket with ID 99999 not found");
  });

  test("PATCH /tickets/:id/assign should assign a ticket", async () => {
    const token = await loginAndGetToken();

    const created = await makeRequest(
      "POST",
      "/tickets",
      {
        customer_id: 1,
        category_id: 1,
        title: "Assign test ticket",
        description: "Testing assignment",
        priority: "medium",
      },
      token,
    );

    const res = await makeRequest(
      "PATCH",
      `/tickets/${created.data.id}/assign`,
      {
        assignee: "Maya",
      },
      token,
    );

    expect(res.status).toBe(200);

    expect(res.data).toMatchObject({
      id: created.data.id,
      assignee: "Maya",
    });
  });

  test("PATCH /tickets/:id/assign should return 404 for non-existent ticket", async () => {
    const token = await loginAndGetToken();

    const res = await makeRequest(
      "PATCH",
      "/tickets/99999/assign",
      {
        assignee: "Maya",
      },
      token,
    );

    expect(res.status).toBe(404);

    expect(res.data.error).toContain("Ticket with ID 99999 not found");
  });

  test("DELETE /tickets/:id should return 404 for non-existent ticket", async () => {
    const token = await loginAndGetToken();

    const res = await makeRequest("DELETE", "/tickets/99999", undefined, token);

    expect(res.status).toBe(404);

    expect(res.data.error).toContain("Ticket with ID 99999 not found");
  });

  test("GET /tickets should filter by priority", async () => {
    const token = await loginAndGetToken();

    await makeRequest(
      "POST",
      "/tickets",
      {
        customer_id: 1,
        category_id: 1,
        title: "High priority ticket",
        description: "High priority test",
        priority: "high",
      },
      token,
    );

    await makeRequest(
      "POST",
      "/tickets",
      {
        customer_id: 1,
        category_id: 1,
        title: "Low priority ticket",
        description: "Low priority test",
        priority: "low",
      },
      token,
    );

    const res = await makeRequest(
      "GET",
      "/tickets?priority=high",
      undefined,
      token,
    );

    expect(res.status).toBe(200);
    expect(res.data.data.length).toBe(1);
    expect(res.data.data[0].priority).toBe("high");
  });

  test("GET /tickets should return 500 when database fails", async () => {
    const token = await loginAndGetToken();

    jest
      .spyOn(ticketRepository, "findAllTickets")
      .mockRejectedValueOnce(new Error("Database connection failed"));

    const res = await makeRequest("GET", "/tickets", undefined, token);

    expect(res.status).toBe(500);
    expect(res.data.statusCode).toBe(500);
  });

  test("GET /tickets should return 401 without authentication", async () => {
    const res = await makeRequest("GET", "/tickets");

    expect(res.status).toBe(401);
    expect(res.data.error).toBe("Unauthorized");
  });

  test("GET /tickets should return tickets with authentication", async () => {
    const token = await loginAndGetToken();

    const res = await makeRequest("GET", "/tickets", undefined, token);

    expect(res.status).toBe(200);
  });

  test("unknown route should return 404", async () => {
    const res = await makeRequest("GET", "/something-that-does-not-exist");

    expect(res.status).toBe(404);
    expect(res.data.statusCode).toBe(404);
  });
});
