import {
  readTickets,
  writeTickets,
  type Ticket,
} from "../repositories/ticketRepository";

export async function createTicket(
  title: string,
  description: string,
  priority: "high" | "medium" | "low" = "medium",
  assignee?: string,
): Promise<Ticket> {
  const existingTickets = await readTickets();

  const maxId = existingTickets.length
    ? Math.max(...existingTickets.map((ticket) => ticket.id))
    : 0;
  const nextId = maxId + 1;

  const newTicket: Ticket = {
    id: nextId,
    title: title,
    description: description,
    priority: priority,
    status: "open",
    assignee: assignee,
  };

  await writeTickets([...existingTickets, newTicket]);
  return newTicket;
}

export async function listTickets(): Promise<Ticket[]> {
  const tickets = await readTickets();
  return tickets;
}

export async function getTicketById(id: number): Promise<Ticket> {
  const allTickets = await readTickets();
  const ticket = allTickets.find((t) => t.id === id);
  if (!ticket) {
    throw new Error(`Ticket with ID ${id} not found`);
  }
  return ticket;
}

export async function updateTicketStatus(
  id: number,
  status: "open" | "in-progress" | "resolved",
): Promise<Ticket> {
  const allTickets = await readTickets();
  const ticket = allTickets.find((t) => t.id === id);
  if (!ticket) {
    throw new Error(`Ticket with ID ${id} not found`);
  }
  ticket.status = status;
  await writeTickets(allTickets);
  return ticket;
}

export async function assignTicket(
  id: number,
  assignee: string,
): Promise<Ticket> {
  const allTickets = await readTickets();
  const ticket = allTickets.find((t) => t.id === id);
  if (!ticket) {
    throw new Error(`Ticket with ID ${id} not found`);
  }
  ticket.assignee = assignee;
  await writeTickets(allTickets);
  return ticket;
}

export async function deleteTicket(id: number): Promise<Ticket[]> {
  const allTickets = await readTickets();
  const ticketToDelete = allTickets.find((t) => t.id === id);
  if (!ticketToDelete) {
    throw new Error(`Ticket with ID ${id} not found`);
  }
  const updatedTickets = allTickets.filter((t) => t.id !== id);
  await writeTickets(updatedTickets);
  return updatedTickets;
}
