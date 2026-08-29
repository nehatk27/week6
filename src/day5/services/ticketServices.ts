import {
  findAllTickets,
  findTicketForAccessCheck,
  createTicketInDb,
  updateTicketStatusInDb,
  assignTicketInDb,
  deleteTicketInDb,
  findCustomerByUserId,
  getTicketFromDb,
  type Ticket,
} from "../repositories/ticketRepository";

import type { AuthenticatedUser } from "../types/auth";
import { NotFoundError, ForbiddenError } from "../middleware/errorHandler";

export interface TicketQuery {
  page: number;
  pageSize: number;
  status?: "open" | "in-progress" | "resolved";
  priority?: "high" | "medium" | "low";
  assignee?: string;
  search?: string;
  sortField?: string;
  sortDirection?: "asc" | "desc";
}

async function checkTicketAccess(
  id: number,
  user: AuthenticatedUser,
): Promise<void> {
  const ticket = await findTicketForAccessCheck(id);

  if (!ticket) {
    throw new NotFoundError(`Ticket with ID ${id} not found`);
  }

  if (user.role === "ADMIN") {
    return;
  }

  if (user.role === "CUSTOMER") {
    if (!ticket.customers || ticket.customers.user_id !== user.userId) {
      throw new ForbiddenError();
    }
    return;
  }

  if (user.role === "AGENT") {
    const isAssigned = ticket.assignments.some(
      (assignment) => assignment.user_id === user.userId,
    );

    if (!isAssigned) {
      throw new ForbiddenError();
    }
    return;
  }

  throw new ForbiddenError();
}

export async function createTicket(
  user: AuthenticatedUser,
  category_id: number,
  title: string,
  description: string,
  priority: "high" | "medium" | "low" = "medium",
): Promise<Ticket> {
  const customer = await findCustomerByUserId(user.userId);

  if (!customer) {
    throw new NotFoundError("Customer profile not found");
  }

  return createTicketInDb(
    customer.id,
    category_id,
    title,
    description,
    priority,
  );
}

export async function listTickets(query: TicketQuery, user: AuthenticatedUser) {
  const result = await findAllTickets(query, user);
  return {
    tickets: result.tickets,
    total: result.total,
    totalPages: result.totalPages,
  };
}

export async function getTicketById(
  id: number,
  user: AuthenticatedUser,
): Promise<Ticket> {
  await checkTicketAccess(id, user);
  const ticket = await getTicketFromDb(id);
  if (!ticket) {
    throw new NotFoundError(`Ticket with ID ${id} not found`);
  }
  return ticket;
}

export async function updateTicketStatus(
  id: number,
  status: "open" | "in-progress" | "resolved",
  user: AuthenticatedUser,
): Promise<Ticket> {
  await checkTicketAccess(id, user);
  const ticket = await updateTicketStatusInDb(id, status);

  if (!ticket) {
    throw new NotFoundError(`Ticket with ID ${id} not found`);
  }
  return ticket;
}

export async function assignTicket(
  id: number,
  assignee: string,
): Promise<Ticket> {
  const ticket = await assignTicketInDb(id, assignee);
  if (!ticket) {
    throw new NotFoundError(`Ticket with ID ${id} not found`);
  }

  return ticket;
}

export async function deleteTicket(id: number): Promise<Ticket> {
  const ticket = await deleteTicketInDb(id);
  if (!ticket) {
    throw new NotFoundError(`Ticket with ID ${id} not found`);
  }

  return ticket;
}
