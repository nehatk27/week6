import prisma from "../db/dbClient";
import { Prisma } from "../../generated/prisma/client";
import type { TicketQuery } from "../services/ticketServices";
import type { AuthenticatedUser } from "../types/auth";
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

export async function getTicketFromDb(id: number): Promise<Ticket | null> {
  const ticket = await prisma.tickets.findUnique({
    where: {
      id,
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

export async function findAllTickets(
  query: TicketQuery,
  user: AuthenticatedUser,
): Promise<TicketListResult> {
  const filters: Prisma.ticketsWhereInput[] = [];
  const where: Prisma.ticketsWhereInput = {
    AND: filters,
  };

  if (user.role === "CUSTOMER") {
    filters.push({
      customers: {
        user_id: user.userId,
      },
    });
  }

  if (user.role === "AGENT") {
    filters.push({
      assignments: {
        some: {
          user_id: user.userId,
        },
      },
    });
  }

  if (query.status) {
    filters.push({
      status: query.status.toUpperCase().replace("-", "_"),
    });
  }
  if (query.priority) {
    filters.push({
      priority: query.priority.toUpperCase(),
    });
  }
  if (query.assignee) {
    filters.push({
      assignments: {
        some: {
          users: {
            name: query.assignee,
          },
        },
      },
    });
  }
  if (query.search) {
    filters.push({
      OR: [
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
      ],
    });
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
      role: "AGENT",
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

  return getTicketFromDb(ticketId);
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

export async function findCustomerByUserId(userId: number) {
  return prisma.customers.findUnique({
    where: {
      user_id: userId,
    },
  });
}

export async function findTicketForAccessCheck(id: number) {
  return prisma.tickets.findUnique({
    where: {
      id: id,
    },
    include: {
      customers: true,
      assignments: true,
    },
  });
}
