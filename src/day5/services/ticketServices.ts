import {
  findAllTickets,
  findTicketById,
  createTicketInDb,
  updateTicketStatusInDb,
  assignTicketInDb,
  deleteTicketInDb,
  type Ticket,
} from "../repositories/ticketRepository";

export async function createTicket(
  customer_id: number,
  category_id: number,
  title: string,
  description: string,
  priority: "high" | "medium" | "low" = "medium",
  assignee?: string,
): Promise<Ticket> {
  return await createTicketInDb(
    customer_id,
    category_id,
    title,
    description,
    priority,
    assignee,
  );
}

export async function listTickets(): Promise<Ticket[]> {
  const tickets = await findAllTickets();
  return tickets;
}

export async function getTicketById(id: number): Promise<Ticket> {
  const ticket = await findTicketById(id);
  if (!ticket) {
    throw new Error(`Ticket with ID ${id} not found`);
  }
  return ticket;
}

export async function updateTicketStatus(
  id: number,
  status: "open" | "in-progress" | "resolved",
): Promise<Ticket> {
  const ticket = await updateTicketStatusInDb(id, status);

  if (!ticket) {
    throw new Error(`Ticket with ID ${id} not found`);
  }
  return ticket;
}

export async function assignTicket(
  id: number,
  assignee: string,
): Promise<Ticket> {
  const ticket = await assignTicketInDb(id, assignee);
  if (!ticket) {
    throw new Error(`Ticket with ID ${id} not found`);
  }

  return ticket;
}

export async function deleteTicket(id: number): Promise<Ticket> {
  const ticket = await deleteTicketInDb(id);
  if (!ticket) {
    throw new Error(`Ticket with ID ${id} not found`);
  }

  return ticket;
}
