import prisma from "../db/dbClient";
import { Prisma } from "../../generated/prisma/client";
import type { TicketQuery } from "../services/ticketServices";
export interface Ticket {
  id: number;
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
  status: "open" | "in-progress" | "resolved";
  assignee?: string;
}

interface TicketListResult {
  tickets: Ticket[];
  total: number;
  totalPages: number;
}

export async function findAllTickets(
  query: TicketQuery,
): Promise<TicketListResult> {
  const where: Prisma.ticketsWhereInput = {};
  if (query.status) {
    where.status = query.status.toUpperCase().replace("-", "_");
  }
  if (query.priority) {
    where.priority = query.priority.toUpperCase();
  }
  if (query.assignee) {
    where.assignments = {
      some: {
        users: {
          name: query.assignee,
        },
      },
    };
  }
  if (query.search) {
    where.OR = [
      {
        title: {
          contains: query.search,
          mode: "insensitive",
        },
      },
      {
        description: {
          contains: query.search,
          mode: "insensitive",
        },
      },
    ];
  }

  let orderBy: Prisma.ticketsOrderByWithRelationInput = {
    created_at: "desc",
  };
  if (query.sortField) {
    orderBy = {
      [query.sortField]: query.sortDirection ?? "asc",
    };
  }

  const skip = (query.page - 1) * query.pageSize;
  const take = query.pageSize;

  const total = await prisma.tickets.count({
    where,
  });
  const totalPages = Math.ceil(total / query.pageSize);

  const tickets = await prisma.tickets.findMany({
    where,
    skip,
    take,
    orderBy,
    include: {
      assignments: {
        include: {
          users: true,
        },
      },
    },
  });

  return {
    tickets: tickets.map((ticket) => ({
      id: ticket.id,
      title: ticket.title,
      description: ticket.description,
      priority: ticket.priority.toLowerCase() as Ticket["priority"],
      status: ticket.status.toLowerCase().replace("_", "-") as Ticket["status"],
      assignee: ticket.assignments[0]?.users.name,
    })),
    total,
    totalPages,
  };
}

export async function findTicketById(id: number): Promise<Ticket | null> {
  const ticket = await prisma.tickets.findUnique({
    where: {
      id: id,
    },
    include: {
      assignments: {
        include: {
          users: true,
        },
      },
    },
  });

  if (!ticket) {
    return null;
  }

  return {
    id: ticket.id,
    title: ticket.title,
    description: ticket.description,
    priority: ticket.priority.toLowerCase() as Ticket["priority"],
    status: ticket.status.toLowerCase().replace("_", "-") as Ticket["status"],
    assignee: ticket.assignments[0]?.users.name,
  };
}

export async function createTicketInDb(
  customerId: number,
  categoryId: number,
  title: string,
  description: string,
  priority: "high" | "medium" | "low",
  assignee?: string,
): Promise<Ticket> {
  const ticket = await prisma.tickets.create({
    data: {
      customer_id: customerId,
      category_id: categoryId,
      title: title,
      description: description,
      priority: priority.toUpperCase(),
    },
  });

  if (assignee) {
    const user = await prisma.users.findFirst({
      where: {
        name: assignee,
      },
    });

    if (user) {
      await prisma.assignments.create({
        data: {
          ticket_id: ticket.id,
          user_id: user.id,
        },
      });
    }
  }

  const createdTicket = await prisma.tickets.findUnique({
    where: {
      id: ticket.id,
    },
    include: {
      assignments: {
        include: {
          users: true,
        },
      },
    },
  });

  return {
    id: createdTicket!.id,
    title: createdTicket!.title,
    description: createdTicket!.description,
    priority: createdTicket!.priority.toLowerCase() as Ticket["priority"],
    status: createdTicket!.status
      .toLowerCase()
      .replace("_", "-") as Ticket["status"],
    assignee: createdTicket!.assignments[0]?.users.name,
  };
}

export async function updateTicketStatusInDb(
  id: number,
  status: "open" | "in-progress" | "resolved",
): Promise<Ticket | null> {
  try {
    const ticket = await prisma.tickets.update({
      where: {
        id: id,
      },
      data: {
        status: status.toUpperCase().replace("-", "_"),
        updated_at: new Date(),
      },
      include: {
        assignments: {
          include: {
            users: true,
          },
        },
      },
    });

    return {
      id: ticket.id,
      title: ticket.title,
      description: ticket.description,
      priority: ticket.priority.toLowerCase() as Ticket["priority"],
      status: ticket.status.toLowerCase().replace("_", "-") as Ticket["status"],
      assignee: ticket.assignments[0]?.users.name,
    };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return null;
    }

    throw error;
  }
}

export async function assignTicketInDb(
  ticketId: number,
  assignee: string,
): Promise<Ticket | null> {
  const ticket = await prisma.tickets.findUnique({
    where: {
      id: ticketId,
    },
  });

  if (!ticket) {
    return null;
  }

  const user = await prisma.users.findFirst({
    where: {
      name: assignee,
    },
  });

  if (!user) {
    return null;
  }

  const assignment = await prisma.assignments.findFirst({
    where: {
      ticket_id: ticketId,
    },
  });

  if (assignment) {
    await prisma.assignments.update({
      where: {
        id: assignment.id,
      },
      data: {
        user_id: user.id,
      },
    });
  } else {
    await prisma.assignments.create({
      data: {
        ticket_id: ticketId,
        user_id: user.id,
      },
    });
  }

  return findTicketById(ticketId);
}

export async function deleteTicketInDb(id: number): Promise<Ticket | null> {
  try {
    const ticket = await prisma.tickets.delete({
      where: {
        id: id,
      },
    });

    return {
      id: ticket.id,
      title: ticket.title,
      description: ticket.description,
      priority: ticket.priority.toLowerCase() as Ticket["priority"],
      status: ticket.status.toLowerCase().replace("_", "-") as Ticket["status"],
    };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return null;
    }

    throw error;
  }
}
