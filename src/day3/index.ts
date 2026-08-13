import http from "node:http";
import {
  addTask,
  listTasks,
  completeTask,
  deleteTask,
} from "../day2/taskService";

export function sendJSON(
  res: http.ServerResponse,
  statusCode: number,
  data: any,
): void {
  res.setHeader("Content-Type", "application/json");
  res.writeHead(statusCode);
  res.end(JSON.stringify(data));
}

function sendError(
  res: http.ServerResponse,
  statusCode: number,
  message: string,
): void {
  const errorObj = { error: message, statusCode: statusCode };
  sendJSON(res, statusCode, errorObj);
}

async function getRequestBody(req: http.IncomingMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(new Error("Invalid JSON body"));
      }
    });
  });
}

export const server = http.createServer(async (req, res) => {
  const method = req.method;
  const url = req.url || "";

  if (method === "GET" && url == "/health") {
    return sendJSON(res, 200, { status: "UP" });
  }

  const parts = url.split("/");

  try {
    if (method === "GET" && url === "/tasks") {
      const tasks = await listTasks("all");
      return sendJSON(res, 200, tasks);
    }

    if (method === "GET" && parts[1] === "tasks" && parts[2]) {
      const id = parseInt(parts[2], 10);
      if (isNaN(id)) {
        return sendError(res, 400, "Invalid Task ID format");
      }

      const tasks = await listTasks("all");
      const task = tasks.find((t) => t.id === id);

      if (!task) {
        return sendError(res, 404, `Task with ID ${id} not found`);
      }
      return sendJSON(res, 200, task);
    }

    if (method === "POST" && url === "/tasks") {
      const body = await getRequestBody(req);

      if (
        !body.title ||
        typeof body.title !== "string" ||
        body.title.trim() === ""
      ) {
        return sendError(
          res,
          400,
          "Validation failed: Title is required and must be a string",
        );
      }
      const newTask = await addTask(body.title);
      return sendJSON(res, 201, newTask);
    }

    if (method === "PATCH" && parts[1] === "tasks" && parts[2]) {
      const id = parseInt(parts[2], 10);
      if (isNaN(id)) {
        return sendError(res, 400, "Invalid Task ID format");
      }
      await completeTask(id);
      return sendJSON(res, 200, { message: `Task with ID ${id} completed` });
    }

    if (method === "DELETE" && parts[1] === "tasks" && parts[2]) {
      const id = parseInt(parts[2], 10);
      if (isNaN(id)) {
        return sendError(res, 400, "Invalid Task ID format");
      }
      await deleteTask(id);
      return sendJSON(res, 200, {
        message: `Task with ID ${id} deleted successfully`,
      });
    }

    return sendError(res, 404, "Route not found!");
  } catch (error: any) {
    return sendError(res, 500, error.message);
  }
});
