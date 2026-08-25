import type { Request, Response } from "express";

import {
  createTicket,
  listTickets,
  deleteTicket,
  updateTicketStatus,
  getTicketById,
  assignTicket,
} from "../services/ticketServices";

import type { TicketQuery } from "../services/ticketServices";

export async function createTicketController(
  req: Request,
  res: Response,
): Promise<void> {
  const { customer_id, category_id, title, description, priority, assignee } =
    req.body;

  if (
    typeof customer_id !== "number" ||
    !Number.isInteger(customer_id) ||
    customer_id < 1 ||
    typeof category_id !== "number" ||
    !Number.isInteger(category_id) ||
    category_id < 1 ||
    typeof title !== "string" ||
    title.trim() === "" ||
    typeof description !== "string" ||
    description.trim() === "" ||
    typeof priority !== "string" ||
    !["high", "medium", "low"].includes(priority) ||
    (assignee !== undefined &&
      (typeof assignee !== "string" || assignee.trim() === ""))
  ) {
    res.status(400).json({
      error: "Validation failed",
      statusCode: 400,
    });
    return;
  }

  const newTicket = await createTicket(
    customer_id,
    category_id,
    title.trim(),
    description.trim(),
    priority as "high" | "medium" | "low",
    assignee?.trim(),
  );
  res.status(201).json(newTicket);
}

export async function listTicketsController(
  req: Request,
  res: Response,
): Promise<void> {
  const {
    page,
    pageSize,
    status,
    priority,
    assignee,
    search,
    sortField,
    sortDirection,
  } = req.query;

  let validatedPage = 1;
  let validatedPageSize = 10;

  if (page !== undefined) {
    const pageNumber = Number(page);

    if (
      Number.isNaN(pageNumber) ||
      !Number.isInteger(pageNumber) ||
      pageNumber < 1
    ) {
      res.status(400).json({
        error: "Validation failed",
        statusCode: 400,
      });
      return;
    }
    validatedPage = pageNumber;
  }

  if (pageSize !== undefined) {
    const pageSizeNumber = Number(pageSize);

    if (
      Number.isNaN(pageSizeNumber) ||
      !Number.isInteger(pageSizeNumber) ||
      pageSizeNumber < 1 ||
      pageSizeNumber > 50
    ) {
      res.status(400).json({
        error: "Validation failed",
        statusCode: 400,
      });
      return;
    }
    validatedPageSize = pageSizeNumber;
  }

  if (status !== undefined) {
    if (
      typeof status !== "string" ||
      !["open", "in-progress", "resolved"].includes(status)
    ) {
      res.status(400).json({
        error: "Validation failed",
        statusCode: 400,
      });
      return;
    }
  }

  if (priority !== undefined) {
    if (
      typeof priority !== "string" ||
      !["high", "medium", "low"].includes(priority)
    ) {
      res.status(400).json({
        error: "Validation failed",
        statusCode: 400,
      });
      return;
    }
  }

  if (assignee !== undefined) {
    if (typeof assignee !== "string" || assignee.trim() === "") {
      res.status(400).json({
        error: "Validation failed",
        statusCode: 400,
      });
      return;
    }
  }

  if (search !== undefined) {
    if (typeof search !== "string" || search.trim() === "") {
      res.status(400).json({
        error: "Validation failed",
        statusCode: 400,
      });
      return;
    }
  }

  const allowedSortFields = [
    "id",
    "title",
    "priority",
    "status",
    "created_at",
    "updated_at",
  ];

  if (sortField !== undefined) {
    if (
      typeof sortField !== "string" ||
      !allowedSortFields.includes(sortField)
    ) {
      res.status(400).json({
        error: "Validation failed",
        statusCode: 400,
      });
      return;
    }
  }

  if (sortDirection !== undefined) {
    if (
      typeof sortDirection !== "string" ||
      !["asc", "desc"].includes(sortDirection)
    ) {
      res.status(400).json({
        error: "Validation failed",
        statusCode: 400,
      });
      return;
    }
  }

  const result = await listTickets({
    page: validatedPage,
    pageSize: validatedPageSize,
    status: status as TicketQuery["status"],
    priority: priority as TicketQuery["priority"],
    assignee: assignee as string | undefined,
    search: search as string | undefined,
    sortField: sortField as string | undefined,
    sortDirection: sortDirection as TicketQuery["sortDirection"],
  });
  res.status(200).json({
    data: result.tickets,
    pagination: {
      page: validatedPage,
      pageSize: validatedPageSize,
      total: result.total,
      totalPages: result.totalPages,
    },
  });
}

export async function getTicketByIdController(
  req: Request,
  res: Response,
): Promise<void> {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({
      error: "Validation failed",
      statusCode: 400,
    });
    return;
  }

  const ticket = await getTicketById(id);
  res.status(200).json(ticket);
}

export async function updateTicketStatusController(
  req: Request,
  res: Response,
): Promise<void> {
  const id = Number(req.params.id);
  const { status } = req.body;

  if (
    !Number.isInteger(id) ||
    id < 1 ||
    typeof status !== "string" ||
    !["open", "in-progress", "resolved"].includes(status)
  ) {
    res.status(400).json({
      error: "Validation failed",
      statusCode: 400,
    });
    return;
  }

  const ticket = await updateTicketStatus(
    id,
    status as "open" | "in-progress" | "resolved",
  );
  res.status(200).json(ticket);
}

export async function assignTicketController(
  req: Request,
  res: Response,
): Promise<void> {
  const id = Number(req.params.id);
  const { assignee } = req.body;

  if (
    !Number.isInteger(id) ||
    id < 1 ||
    typeof assignee !== "string" ||
    assignee.trim() === ""
  ) {
    res.status(400).json({
      error: "Validation failed",
      statusCode: 400,
    });
    return;
  }

  const ticket = await assignTicket(id, assignee);
  res.status(200).json(ticket);
}

export async function deleteTicketController(
  req: Request,
  res: Response,
): Promise<void> {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({
      error: "Validation failed",
      statusCode: 400,
    });
    return;
  }
  await deleteTicket(id);

  res.status(200).json({
    message: `Ticket with ID ${id} deleted successfully`,
  });
}
