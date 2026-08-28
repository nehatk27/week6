import http from "node:http";
import { app } from "../app";
import { resetTestDatabase } from "./testUtils";
import prismaTest from "../db/prismaTest";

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

describe("auth API tests", () => {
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

  test("POST /auth/register should register a new user", async () => {
    const res = await makeRequest("POST", "/auth/register", {
      name: "neha",
      email: "neha@test.com",
      password: "Pass123@",
    });

    expect(res.status).toBe(201);
    expect(res.data).toMatchObject({
      name: "neha",
      email: "neha@test.com",
      role: "USER",
    });

    expect(res.data.password).toBeUndefined(); //verify the API doesn't accidentally return a plain password field.
    expect(res.data.password_hash).toBeUndefined(); // verify the API doesn't expose the hashed password.
  });

  test("POST /auth/register should return 400 for invalid input ", async () => {
    const res = await makeRequest("POST", "/auth/register", {
      name: "neha",
      email: "neha@test.com",
      password: "small",
    });

    expect(res.status).toBe(400);
    expect(res.data.error).toBe("Validation failed");
  });

  test("POST /auth/register should return 409 for duplicate email", async () => {
    const res = await makeRequest("POST", "/auth/register", {
      name: "neha",
      email: "neha@test.com",
      password: "Pass123@",
    });

    const res2 = await makeRequest("POST", "/auth/register", {
      name: "neha2",
      email: "neha@test.com",
      password: "Pass111@",
    });

    expect(res2.status).toBe(409);
    expect(res2.data.error).toBe("Email already registered");
  });

  test("POST /auth/login should login with valid credentials", async () => {
    const res = await makeRequest("POST", "/auth/login", {
      email: "maya@test.com",
      password: "TestPassword123",
    });

    expect(res.status).toBe(200);
    expect(res.data).toMatchObject({
      name: "Maya",
      email: "maya@test.com",
      role: "AGENT",
    });
    expect(typeof res.data.token).toBe("string");
    expect(res.data.password).toBeUndefined();
    expect(res.data.password_hash).toBeUndefined();
  });

  test("POST /auth/login should return 401 for wrong password", async () => {
    const res = await makeRequest("POST", "/auth/login", {
      email: "maya@test.com",
      password: "TestWrongPassword123",
    });

    expect(res.status).toBe(401);
    expect(res.data.error).toBe("Invalid email or password");
  });

  test("POST /auth/login should return 401 for non-existent email", async () => {
    const res = await makeRequest("POST", "/auth/login", {
      email: "wrong@test.com",
      password: "TestPassword123",
    });

    expect(res.status).toBe(401);
    expect(res.data.error).toBe("Invalid email or password");
  });
});
