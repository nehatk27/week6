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
  origin?: string,
): Promise<{ status: number; data: any; headers: Headers }> {
  const headers: Record<string, string> = {};

  if (body) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (origin) {
    headers.Origin = origin;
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
    headers: response.headers,
  };
}

async function loginAndGetCustomerToken(): Promise<string> {
  const res = await makeRequest("POST", "/auth/login", {
    email: "customer@test.com",
    password: "TestPassword123",
  });

  expect(res.status).toBe(200);
  return res.data.token;
}

async function loginAndGetSecondCustomerToken(): Promise<string> {
  const res = await makeRequest("POST", "/auth/login", {
    email: "customer2@test.com",
    password: "TestPassword123",
  });
  expect(res.status).toBe(200);
  return res.data.token;
}

async function loginAndGetAgentToken(): Promise<string> {
  const res = await makeRequest("POST", "/auth/login", {
    email: "maya@test.com",
    password: "TestPassword123",
  });

  expect(res.status).toBe(200);
  return res.data.token;
}

async function loginAndGetAdminToken(): Promise<string> {
  const res = await makeRequest("POST", "/auth/login", {
    email: "admin@test.com",
    password: "TestPassword123",
  });

  expect(res.status).toBe(200);
  return res.data.token;
}

describe("Ticket API tests", () => {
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
    const token = await loginAndGetAgentToken();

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
    const token = await loginAndGetCustomerToken();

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
    const token = await loginAndGetCustomerToken();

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
    const token = await loginAndGetCustomerToken();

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
    const token = await loginAndGetAgentToken();

    const res = await makeRequest("GET", "/tickets/99999", undefined, token);

    expect(res.status).toBe(404);
    expect(res.data.error).toContain("Ticket with ID 99999 not found");
  });

  test("GET /tickets/:id should return 400 for invalid ID", async () => {
    const token = await loginAndGetAgentToken();

    const res = await makeRequest("GET", "/tickets/abc", undefined, token);

    expect(res.status).toBe(400);
    expect(res.data.error).toBe("Validation failed");
  });

  test("PATCH /tickets/:id/status should update ticket status", async () => {
    const customerToken = await loginAndGetCustomerToken();
    const agentToken = await loginAndGetAgentToken();
    const adminToken = await loginAndGetAdminToken();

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
      customerToken,
    );

    expect(created.status).toBe(201);

    const assigned = await makeRequest(
      "PATCH",
      `/tickets/${created.data.id}/assign`,
      {
        assignee: "Maya",
      },
      adminToken,
    );

    expect(assigned.status).toBe(200);

    const res = await makeRequest(
      "PATCH",
      `/tickets/${created.data.id}/status`,
      {
        status: "resolved",
      },
      agentToken,
    );

    expect(res.status).toBe(200);

    expect(res.data).toMatchObject({
      id: created.data.id,
      status: "resolved",
    });
  });

  test("PATCH /tickets/:id/status should return 404 for non-existent ticket", async () => {
    const token = await loginAndGetAgentToken();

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
    const customerToken = await loginAndGetCustomerToken();
    const adminToken = await loginAndGetAdminToken();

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
      customerToken,
    );

    expect(created.status).toBe(201);

    const res = await makeRequest(
      "PATCH",
      `/tickets/${created.data.id}/assign`,
      {
        assignee: "Maya",
      },
      adminToken,
    );

    expect(res.status).toBe(200);

    expect(res.data).toMatchObject({
      id: created.data.id,
      assignee: "Maya",
    });
  });

  test("PATCH /tickets/:id/assign should return 404 for non-existent ticket", async () => {
    const token = await loginAndGetAdminToken();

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
    const token = await loginAndGetAdminToken();

    const res = await makeRequest("DELETE", "/tickets/99999", undefined, token);

    expect(res.status).toBe(404);

    expect(res.data.error).toContain("Ticket with ID 99999 not found");
  });

  test("GET /tickets should filter by priority", async () => {
    const token = await loginAndGetCustomerToken();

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
    const token = await loginAndGetAgentToken();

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
    const token = await loginAndGetAgentToken();

    const res = await makeRequest("GET", "/tickets", undefined, token);

    expect(res.status).toBe(200);
  });

  test("Customer cannot access another customer's ticket", async () => {
    const customer1Token = await loginAndGetCustomerToken();
    const customer2Token = await loginAndGetSecondCustomerToken();

    const created = await makeRequest(
      "POST",
      "/tickets",
      {
        category_id: 1,
        title: "Customer 2 private ticket",
        description: "This belongs to customer 2",
        priority: "high",
      },
      customer2Token,
    );

    expect(created.status).toBe(201);

    const res = await makeRequest(
      "GET",
      `/tickets/${created.data.id}`,
      undefined,
      customer1Token,
    );

    expect(res.status).toBe(403);
    expect(res.data.error).toBe("Forbidden");
  });

  test("Customer cannot update ticket status", async () => {
    const customerToken = await loginAndGetCustomerToken();

    const created = await makeRequest(
      "POST",
      "/tickets",
      {
        category_id: 1,
        title: "Customer status test",
        description: "Testing customer permission",
        priority: "high",
      },
      customerToken,
    );

    expect(created.status).toBe(201);

    const res = await makeRequest(
      "PATCH",
      `/tickets/${created.data.id}/status`,
      {
        status: "resolved",
      },
      customerToken,
    );

    expect(res.status).toBe(403);
    expect(res.data.error).toBe("Forbidden");
  });

  test("Unassigned agent cannot view ticket", async () => {
    const customerToken = await loginAndGetCustomerToken();
    const agentToken = await loginAndGetAgentToken();

    const created = await makeRequest(
      "POST",
      "/tickets",
      {
        category_id: 1,
        title: "Unassigned agent test",
        description: "Agent should not access this ticket",
        priority: "high",
      },
      customerToken,
    );

    expect(created.status).toBe(201);

    const res = await makeRequest(
      "GET",
      `/tickets/${created.data.id}`,
      undefined,
      agentToken,
    );

    expect(res.status).toBe(403);
    expect(res.data.error).toBe("Forbidden");
  });

  test("Assigned agent can view ticket", async () => {
    const customerToken = await loginAndGetCustomerToken();
    const agentToken = await loginAndGetAgentToken();
    const adminToken = await loginAndGetAdminToken();

    const created = await makeRequest(
      "POST",
      "/tickets",
      {
        category_id: 1,
        title: "Assigned agent test",
        description: "Agent should access this ticket",
        priority: "high",
      },
      customerToken,
    );

    expect(created.status).toBe(201);

    const assigned = await makeRequest(
      "PATCH",
      `/tickets/${created.data.id}/assign`,
      {
        assignee: "Maya",
      },
      adminToken,
    );

    expect(assigned.status).toBe(200);

    const res = await makeRequest(
      "GET",
      `/tickets/${created.data.id}`,
      undefined,
      agentToken,
    );

    expect(res.status).toBe(200);
    expect(res.data).toMatchObject({
      id: created.data.id,
      title: "Assigned agent test",
    });
  });

  test("Unassigned agent cannot update ticket status", async () => {
    const customerToken = await loginAndGetCustomerToken();
    const agentToken = await loginAndGetAgentToken();

    const created = await makeRequest(
      "POST",
      "/tickets",
      {
        category_id: 1,
        title: "Unassigned status update test",
        description: "Agent is not assigned",
        priority: "medium",
      },
      customerToken,
    );

    expect(created.status).toBe(201);

    const res = await makeRequest(
      "PATCH",
      `/tickets/${created.data.id}/status`,
      {
        status: "resolved",
      },
      agentToken,
    );

    expect(res.status).toBe(403);
    expect(res.data.error).toBe("Forbidden");
  });

  test("Assigned agent can update ticket status", async () => {
    const customerToken = await loginAndGetCustomerToken();
    const adminToken = await loginAndGetAdminToken();
    const agentToken = await loginAndGetAgentToken();

    const created = await makeRequest(
      "POST",
      "/tickets",
      {
        category_id: 1,
        title: "Status update permission test",
        description: "Testing assigned agent update",
        priority: "medium",
      },
      customerToken,
    );

    expect(created.status).toBe(201);

    const assigned = await makeRequest(
      "PATCH",
      `/tickets/${created.data.id}/assign`,
      {
        assignee: "Maya",
      },
      adminToken,
    );

    expect(assigned.status).toBe(200);

    const res = await makeRequest(
      "PATCH",
      `/tickets/${created.data.id}/status`,
      {
        status: "resolved",
      },
      agentToken,
    );

    expect(res.status).toBe(200);

    expect(res.data).toMatchObject({
      id: created.data.id,
      status: "resolved",
    });
  });

  test("Agent cannot assign ticket", async () => {
    const customerToken = await loginAndGetCustomerToken();
    const agentToken = await loginAndGetAgentToken();

    const created = await makeRequest(
      "POST",
      "/tickets",
      {
        category_id: 1,
        title: "Agent assignment permission test",
        description: "Agent should not assign tickets",
        priority: "medium",
      },
      customerToken,
    );

    const res = await makeRequest(
      "PATCH",
      `/tickets/${created.data.id}/assign`,
      {
        assignee: "Maya",
      },
      agentToken,
    );

    expect(res.status).toBe(403);
    expect(res.data.error).toBe("Forbidden");
  });

  test("Customer cannot delete ticket", async () => {
    const customerToken = await loginAndGetCustomerToken();

    const created = await makeRequest(
      "POST",
      "/tickets",
      {
        category_id: 1,
        title: "Customer delete test",
        description: "Customer should not delete ticket",
        priority: "low",
      },
      customerToken,
    );

    const res = await makeRequest(
      "DELETE",
      `/tickets/${created.data.id}`,
      undefined,
      customerToken,
    );

    expect(res.status).toBe(403);
    expect(res.data.error).toBe("Forbidden");
  });

  test("unknown route should return 404", async () => {
    const res = await makeRequest("GET", "/something-that-does-not-exist");

    expect(res.status).toBe(404);
    expect(res.data.statusCode).toBe(404);
  });

  describe("Security protection", () => {
    test("should include security headers", async () => {
      const res = await makeRequest("GET", "/health");
      expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    });

    test("should reject request bodies larger than 100kb", async () => {
      const largeDescription = "a".repeat(101 * 1024);

      const res = await makeRequest("POST", "/tickets", {
        category_id: 1,
        title: "Large ticket",
        description: largeDescription,
        priority: "high",
      });
      expect(res.status).toBe(413);
    });

    test("should not allow browser origins by default", async () => {
      const response = await makeRequest(
        "GET",
        "/health",
        undefined,
        undefined,
        "http://malicious-site.com",
      );
      expect(response.headers.get("access-control-allow-origin")).toBeNull();
    });
  });
});
