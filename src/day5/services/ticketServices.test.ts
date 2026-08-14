import fs from "node:fs/promises";

import {
  createTicket,
  listTickets,
  getTicketById,
  updateTicketStatus,
  assignTicket,
  deleteTicket,
} from "./ticketServices";

const FILE_PATH = "./tickets.json";

describe("Ticket Service", () => {
  beforeEach(async () => {
    try {
      await fs.unlink(FILE_PATH);
    } catch {}
  });

  test("should create a ticket", async () => {
    const ticket = await createTicket("Login issue", "Unable to login", "high");

    expect(ticket).toMatchObject({
      id: 1,
      title: "Login issue",
      description: "Unable to login",
      priority: "high",
      status: "open",
    });
  });

  test("should list tickets", async () => {
    await createTicket("Login issue", "Unable to login", "high");

    const tickets = await listTickets();

    expect(tickets).toHaveLength(1);
    expect(tickets[0].title).toBe("Login issue");
  });

  test("should get a ticket by ID", async () => {
    await createTicket("Login issue", "Unable to login", "high");

    const ticket = await getTicketById(1);

    expect(ticket.id).toBe(1);
    expect(ticket.title).toBe("Login issue");
  });

  test("should update ticket status by ID", async () => {
    await createTicket("Login issue", "Unable to login", "high");

    const updatedTicket = await updateTicketStatus(1, "resolved");

    expect(updatedTicket.id).toBe(1);
    expect(updatedTicket.status).toBe("resolved");
  });

  test("should assign a ticket", async () => {
    await createTicket("Login issue", "Unable to login", "high");

    const updatedTicket = await assignTicket(1, "neha");

    expect(updatedTicket.id).toBe(1);
    expect(updatedTicket.assignee).toBe("neha");
  });

  test("should delete a ticket", async () => {
    await createTicket("Login issue", "Unable to login", "high");

    const updatedTickets = await deleteTicket(1);
    expect(updatedTickets).toEqual([]);
  });

  test("should throw an error when ticket ID does not exist", async () => {
    await expect(getTicketById(999)).rejects.toThrow(
      "Ticket with ID 999 not found",
    );
  });

  test("should throw an error when updating a non-existent ticket", async () => {
    await expect(updateTicketStatus(999, "resolved")).rejects.toThrow(
      "Ticket with ID 999 not found",
    );
  });

  test("should throw an error when assigning a non-existent ticket", async () => {
    await expect(assignTicket(999, "neha")).rejects.toThrow(
      "Ticket with ID 999 not found",
    );
  });

  test("should throw an error when deleting a non-existent ticket", async () => {
    await expect(deleteTicket(999)).rejects.toThrow(
      "Ticket with ID 999 not found",
    );
  });
});
