import swaggerJSDoc from "swagger-jsdoc";

const swaggerDefinition = {
  openapi: "3.0.0",

  info: {
    title: "Support Ticket API",
    version: "1.0.0",
    description: "API documentation for the Support Ticket API",
  },

  servers: [
    {
      url: "http://localhost:3000",
      description: "Local development server",
    },
  ],

  tags: [
    {
      name: "Health",
      description: "API health check",
    },
    {
      name: "Auth",
      description: "Authentication endpoints",
    },
    {
      name: "Tickets",
      description: "Support ticket management",
    },
  ],

  paths: {
    "/health": {
      get: {
        summary: "Check API and database health",
        tags: ["Health"],

        responses: {
          "200": {
            description: "API and database are healthy",
          },

          "503": {
            description: "Database is unavailable",
          },
        },
      },
    },

    "/auth/register": {
      post: {
        summary: "Register a new user",
        tags: ["Auth"],

        requestBody: {
          required: true,

          content: {
            "application/json": {
              schema: {
                type: "object",

                required: ["name", "email", "password"],

                properties: {
                  name: {
                    type: "string",
                    example: "Neha",
                  },

                  email: {
                    type: "string",
                    format: "email",
                    example: "neha@example.com",
                  },

                  password: {
                    type: "string",
                    minLength: 8,
                    example: "Pass123@",
                  },
                },
              },
            },
          },
        },

        responses: {
          "201": {
            description: "User registered successfully",
          },

          "400": {
            description: "Validation failed",
          },

          "409": {
            description: "Email already registered",
          },
        },
      },
    },

    "/auth/login": {
      post: {
        summary: "Login a user",
        tags: ["Auth"],

        requestBody: {
          required: true,

          content: {
            "application/json": {
              schema: {
                type: "object",

                required: ["email", "password"],

                properties: {
                  email: {
                    type: "string",
                    format: "email",
                    example: "maya@test.com",
                  },

                  password: {
                    type: "string",
                    minLength: 8,
                    example: "TestPassword123",
                  },
                },
              },
            },
          },
        },

        responses: {
          "200": {
            description: "Login successful",
          },

          "400": {
            description: "Validation failed",
          },

          "401": {
            description: "Invalid credentials",
          },
        },
      },
    },

    "/auth/me": {
      get: {
        summary: "Get current authenticated user",
        tags: ["Auth"],

        security: [
          {
            bearerAuth: [],
          },
        ],

        responses: {
          "200": {
            description: "Current user returned successfully",
          },

          "401": {
            description: "Unauthorized",
          },
        },
      },
    },

    "/tickets": {
      get: {
        summary: "List tickets",
        tags: ["Tickets"],

        security: [
          {
            bearerAuth: [],
          },
        ],

        parameters: [
          {
            name: "page",
            in: "query",
            schema: {
              type: "integer",
              minimum: 1,
              default: 1,
            },
          },

          {
            name: "pageSize",
            in: "query",
            schema: {
              type: "integer",
              minimum: 1,
              maximum: 50,
              default: 10,
            },
          },

          {
            name: "status",
            in: "query",
            schema: {
              type: "string",
              enum: ["open", "in-progress", "resolved"],
            },
          },

          {
            name: "priority",
            in: "query",
            schema: {
              type: "string",
              enum: ["high", "medium", "low"],
            },
          },

          {
            name: "assignee",
            in: "query",
            schema: {
              type: "string",
            },
          },

          {
            name: "search",
            in: "query",
            schema: {
              type: "string",
            },
          },

          {
            name: "sortField",
            in: "query",
            schema: {
              type: "string",
              enum: [
                "id",
                "title",
                "priority",
                "status",
                "created_at",
                "updated_at",
              ],
            },
          },

          {
            name: "sortDirection",
            in: "query",
            schema: {
              type: "string",
              enum: ["asc", "desc"],
            },
          },
        ],

        responses: {
          "200": {
            description: "Tickets returned successfully",
          },

          "400": {
            description: "Validation failed",
          },

          "401": {
            description: "Unauthorized",
          },
        },
      },

      post: {
        summary: "Create a new ticket",
        tags: ["Tickets"],

        security: [
          {
            bearerAuth: [],
          },
        ],

        requestBody: {
          required: true,

          content: {
            "application/json": {
              schema: {
                type: "object",

                required: ["category_id", "title", "description", "priority"],

                properties: {
                  category_id: {
                    type: "integer",
                    example: 1,
                  },

                  title: {
                    type: "string",
                    example: "Cannot login",
                  },

                  description: {
                    type: "string",
                    example: "Unable to login to my account",
                  },

                  priority: {
                    type: "string",
                    enum: ["high", "medium", "low"],
                    example: "high",
                  },
                },
              },
            },
          },
        },

        responses: {
          "201": {
            description: "Ticket created successfully",
          },

          "400": {
            description: "Validation failed",
          },

          "401": {
            description: "Unauthorized",
          },

          "403": {
            description: "Forbidden",
          },

          "404": {
            description: "Customer profile or related resource not found",
          },
        },
      },
    },

    "/tickets/{id}": {
      get: {
        summary: "Get a ticket by ID",
        tags: ["Tickets"],

        security: [
          {
            bearerAuth: [],
          },
        ],

        parameters: [
          {
            name: "id",
            in: "path",
            required: true,

            schema: {
              type: "integer",
              minimum: 1,
            },
          },
        ],

        responses: {
          "200": {
            description: "Ticket returned successfully",
          },

          "400": {
            description: "Validation failed",
          },

          "401": {
            description: "Unauthorized",
          },

          "403": {
            description: "Forbidden",
          },

          "404": {
            description: "Ticket not found",
          },
        },
      },

      delete: {
        summary: "Delete a ticket",
        tags: ["Tickets"],

        security: [
          {
            bearerAuth: [],
          },
        ],

        parameters: [
          {
            name: "id",
            in: "path",
            required: true,

            schema: {
              type: "integer",
              minimum: 1,
            },
          },
        ],

        responses: {
          "204": {
            description: "Ticket deleted successfully",
          },

          "400": {
            description: "Validation failed",
          },

          "401": {
            description: "Unauthorized",
          },

          "403": {
            description: "Forbidden",
          },

          "404": {
            description: "Ticket not found",
          },
        },
      },
    },

    "/tickets/{id}/status": {
      patch: {
        summary: "Update ticket status",
        tags: ["Tickets"],

        security: [
          {
            bearerAuth: [],
          },
        ],

        parameters: [
          {
            name: "id",
            in: "path",
            required: true,

            schema: {
              type: "integer",
              minimum: 1,
            },
          },
        ],

        requestBody: {
          required: true,

          content: {
            "application/json": {
              schema: {
                type: "object",

                required: ["status"],

                properties: {
                  status: {
                    type: "string",
                    enum: ["open", "in-progress", "resolved"],
                    example: "resolved",
                  },
                },
              },
            },
          },
        },

        responses: {
          "200": {
            description: "Ticket status updated successfully",
          },

          "400": {
            description: "Validation failed",
          },

          "401": {
            description: "Unauthorized",
          },

          "403": {
            description: "Forbidden",
          },

          "404": {
            description: "Ticket not found",
          },
        },
      },
    },

    "/tickets/{id}/assign": {
      patch: {
        summary: "Assign a ticket to an agent",
        tags: ["Tickets"],

        security: [
          {
            bearerAuth: [],
          },
        ],

        parameters: [
          {
            name: "id",
            in: "path",
            required: true,

            schema: {
              type: "integer",
              minimum: 1,
            },
          },
        ],

        requestBody: {
          required: true,

          content: {
            "application/json": {
              schema: {
                type: "object",

                required: ["assignee"],

                properties: {
                  assignee: {
                    type: "string",
                    example: "Maya",
                  },
                },
              },
            },
          },
        },

        responses: {
          "200": {
            description: "Ticket assigned successfully",
          },

          "400": {
            description: "Validation failed",
          },

          "401": {
            description: "Unauthorized",
          },

          "403": {
            description: "Forbidden",
          },

          "404": {
            description: "Ticket or agent not found",
          },
        },
      },
    },
  },

  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
  },
};

export const swaggerSpec = swaggerJSDoc({
  definition: swaggerDefinition,
  apis: [],
});
