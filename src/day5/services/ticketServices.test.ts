import {
  createTicket,
  listTickets,
  getTicketById,
  updateTicketStatus,
  assignTicket,
  deleteTicket,
} from "./ticketServices";

import { resetTestDatabase } from "../tests/testUtils";
import prismaTest from "../db/prismaTest";
import { AuthenticatedUser } from "../types/auth";

const customerUser: AuthenticatedUser = {
  userId: 3,
  email: "testemail@test.com",
  role: "CUSTOMER",
};

const adminUser: AuthenticatedUser = {
  userId: 4,
  email: "testemail@test.com",
  role: "ADMIN",
};

describe("Ticket Service", () => {
  beforeEach(async () => {
    await resetTestDatabase();
  });

  afterAll(async () => {
    await prismaTest.$disconnect();
  });

  test("should create a ticket", async () => {
    const ticket = await createTicket(
      customerUser,
      1,
      "Login issue",
      "Unable to login",
      "high",
    );

    expect(ticket).toMatchObject({
      title: "Login issue",
      description: "Unable to login",
      priority: "high",
      status: "open",
    });

    expect(ticket.id).toBeGreaterThan(0);
  });

  test("should list tickets", async () => {
    const createdTicket = await createTicket(
      customerUser,
      1,
      "Login issue",
      "Unable to login",
      "high",
    );

    const result = await listTickets(
      {
        page: 1,
        pageSize: 10,
      },
      adminUser,
    );

    expect(
      result.tickets.some((ticket) => ticket.id === createdTicket.id),
    ).toBe(true);
  });

  test("should get a ticket by ID", async () => {
    const createdTicket = await createTicket(
      customerUser,
      1,
      "Login issue",
      "Unable to login",
      "high",
    );

    const ticket = await getTicketById(createdTicket.id, adminUser);

    expect(ticket.id).toBe(createdTicket.id);
    expect(ticket.title).toBe("Login issue");
  });

  test("should update ticket status by ID", async () => {
    const createdTicket = await createTicket(
      customerUser,
      1,
      "Login issue",
      "Unable to login",
      "high",
    );

    const updatedTicket = await updateTicketStatus(
      createdTicket.id,
      "resolved",
      adminUser,
    );

    expect(updatedTicket.id).toBe(createdTicket.id);
    expect(updatedTicket.status).toBe("resolved");
  });

  test("should assign a ticket", async () => {
    const createdTicket = await createTicket(
      customerUser,
      1,
      "Login issue",
      "Unable to login",
      "high",
    );

    const updatedTicket = await assignTicket(createdTicket.id, "Maya");

    expect(updatedTicket.id).toBe(createdTicket.id);
    expect(updatedTicket.assignee).toBe("Maya");
  });

  test("should throw an error when ticket ID does not exist", async () => {
    await expect(getTicketById(999, adminUser)).rejects.toThrow(
      "Ticket with ID 999 not found",
    );
  });

  test("should throw an error when updating a non-existent ticket", async () => {
    await expect(
      updateTicketStatus(999, "resolved", adminUser),
    ).rejects.toThrow("Ticket with ID 999 not found");
  });

  test("should throw an error when assigning a non-existent ticket", async () => {
    await expect(assignTicket(999, "Maya")).rejects.toThrow(
      "Ticket with ID 999 not found",
    );
  });

  test("should throw an error when deleting a non-existent ticket", async () => {
    await expect(deleteTicket(999)).rejects.toThrow(
      "Ticket with ID 999 not found",
    );
  });
});
