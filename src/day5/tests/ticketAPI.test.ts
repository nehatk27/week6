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
  beforeEach(async () => {
    await resetTestDatabase();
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
    const res = await makeRequest("GET", "/tickets");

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
    const res = await makeRequest("POST", "/tickets", {
      customer_id: 1,
      category_id: 1,
      title: "   ",
      description: "Cannot login",
      priority: "high",
    });

    expect(res.status).toBe(400);
    expect(res.data.error).toBe("Validation failed");
  });

  test("POST /tickets should create a new ticket", async () => {
    const res = await makeRequest("POST", "/tickets", {
      customer_id: 1,
      category_id: 1,
      title: "API test ticket",
      description: "Testing ticket creation",
      priority: "medium",
    });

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
    const created = await makeRequest("POST", "/tickets", {
      customer_id: 1,
      category_id: 1,
      title: "GET test ticket",
      description: "Testing get ticket",
      priority: "medium",
    });

    const res = await makeRequest("GET", `/tickets/${created.data.id}`);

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
    const res = await makeRequest("GET", "/tickets/99999");

    expect(res.status).toBe(404);
    expect(res.data.error).toContain("Ticket with ID 99999 not found");
  });

  test("GET /tickets/:id should return 400 for invalid ID", async () => {
    const res = await makeRequest("GET", "/tickets/abc");

    expect(res.status).toBe(400);
    expect(res.data.error).toBe("Validation failed");
  });

  test("PATCH /tickets/:id/status should update ticket status", async () => {
    const created = await makeRequest("POST", "/tickets", {
      customer_id: 1,
      category_id: 1,
      title: "Status test ticket",
      description: "Testing status update",
      priority: "medium",
    });

    const res = await makeRequest(
      "PATCH",
      `/tickets/${created.data.id}/status`,
      {
        status: "resolved",
      },
    );

    expect(res.status).toBe(200);

    expect(res.data).toMatchObject({
      id: created.data.id,
      status: "resolved",
    });
  });

  test("PATCH /tickets/:id/status should return 404 for non-existent ticket", async () => {
    const res = await makeRequest("PATCH", "/tickets/99999/status", {
      status: "resolved",
    });

    expect(res.status).toBe(404);

    expect(res.data.error).toContain("Ticket with ID 99999 not found");
  });

  test("PATCH /tickets/:id/assign should assign a ticket", async () => {
    const created = await makeRequest("POST", "/tickets", {
      customer_id: 1,
      category_id: 1,
      title: "Assign test ticket",
      description: "Testing assignment",
      priority: "medium",
    });

    const res = await makeRequest(
      "PATCH",
      `/tickets/${created.data.id}/assign`,
      {
        assignee: "Maya",
      },
    );

    expect(res.status).toBe(200);

    expect(res.data).toMatchObject({
      id: created.data.id,
      assignee: "Maya",
    });
  });

  test("PATCH /tickets/:id/assign should return 404 for non-existent ticket", async () => {
    const res = await makeRequest("PATCH", "/tickets/99999/assign", {
      assignee: "Maya",
    });

    expect(res.status).toBe(404);

    expect(res.data.error).toContain("Ticket with ID 99999 not found");
  });

  test("DELETE /tickets/:id should return 404 for non-existent ticket", async () => {
    const res = await makeRequest("DELETE", "/tickets/99999");

    expect(res.status).toBe(404);

    expect(res.data.error).toContain("Ticket with ID 99999 not found");
  });

  test("GET /tickets should filter by priority", async () => {
    await makeRequest("POST", "/tickets", {
      customer_id: 1,
      category_id: 1,
      title: "High priority ticket",
      description: "High priority test",
      priority: "high",
    });

    await makeRequest("POST", "/tickets", {
      cutsomer_id: 1,
      category_id: 1,
      title: "Low priority ticket",
      description: "Low priority test",
      priority: "low",
    });

    const res = await makeRequest("GET", "/tickets?priority=high");

    expect(res.status).toBe(200);
    expect(res.data.data.length).toBe(1);
    expect(res.data.data[0].priority).toBe("high");
  });

  test("GET /tickets should return 500 when database fails", async () => {
    jest
      .spyOn(ticketRepository, "findAllTickets")
      .mockRejectedValueOnce(new Error("Database connection failed"));

    const res = await makeRequest("GET", "/tickets");

    expect(res.status).toBe(500);
    expect(res.data.statusCode).toBe(500);
  });

  test("unknown route should return 404", async () => {
    const res = await makeRequest("GET", "/something-that-does-not-exist");

    expect(res.status).toBe(404);
    expect(res.data.statusCode).toBe(404);
  });
});
