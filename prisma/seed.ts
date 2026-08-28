import prisma from "../src/day5/db/prisma";

async function main() {
  console.log("Seeding database...");

  await prisma.customers.createMany({
    skipDuplicates: true,
    data: [
      {
        name: "Aami",
        email: "aami@gmail.com",
      },
      {
        name: "Adhil",
        email: "adhil@gmail.com",
      },
      {
        name: "Mufi",
        email: "mufi@gmail.com",
      },
    ],
  });

  const categories = [
    {
      name: "Technical",
      description: "Technical issues",
    },
    {
      name: "Billing",
      description: "Payment and billing issues",
    },
    {
      name: "Account",
      description: "Account-related issues",
    },
  ];

  for (const category of categories) {
    const existingCategory = await prisma.categories.findFirst({
      where: {
        name: category.name,
      },
    });

    if (!existingCategory) {
      await prisma.categories.create({
        data: category,
      });
    }
  }

  await prisma.users.createMany({
    skipDuplicates: true,
    data: [
      {
        name: "Rahul",
        email: "rahul@example.com",
        role: "agent",
      },
      {
        name: "Anu",
        email: "anu@example.com",
        role: "agent",
      },
      {
        name: "Maya",
        email: "maya@example.com",
        role: "admin",
      },
    ],
  });

  const technicalCategory = await prisma.categories.findFirst({
    where: {
      name: "Technical",
    },
  });

  const billingCategory = await prisma.categories.findFirst({
    where: {
      name: "Billing",
    },
  });

  const accountCategory = await prisma.categories.findFirst({
    where: {
      name: "Account",
    },
  });

  const aami = await prisma.customers.findUnique({
    where: {
      email: "aami@gmail.com",
    },
  });

  const adhil = await prisma.customers.findUnique({
    where: {
      email: "adhil@gmail.com",
    },
  });

  const mufi = await prisma.customers.findUnique({
    where: {
      email: "mufi@gmail.com",
    },
  });

  if (
    technicalCategory &&
    billingCategory &&
    accountCategory &&
    aami &&
    adhil &&
    mufi
  ) {
    const ticketData = [
      {
        customer_id: aami.id,
        category_id: technicalCategory.id,
        title: "Cannot login",
        description: "Unable to log into the account",
        priority: "HIGH",
        status: "RESOLVED",
      },
      {
        customer_id: aami.id,
        category_id: billingCategory.id,
        title: "Payment failed",
        description: "Payment fails during checkout",
        priority: "HIGH",
        status: "OPEN",
      },
      {
        customer_id: adhil.id,
        category_id: technicalCategory.id,
        title: "API Error",
        description: "API returns an unexpected error",
        priority: "MEDIUM",
        status: "IN_PROGRESS",
      },
      {
        customer_id: adhil.id,
        category_id: accountCategory.id,
        title: "Update email",
        description: "Customer wants to change email",
        priority: "LOW",
        status: "OPEN",
      },
      {
        customer_id: mufi.id,
        category_id: billingCategory.id,
        title: "Refund request",
        description: "Customer requested a refund",
        priority: "HIGH",
        status: "RESOLVED",
      },
    ];

    const createdTickets = [];

    for (const data of ticketData) {
      let ticket = await prisma.tickets.findFirst({
        where: {
          title: data.title,
          customer_id: data.customer_id,
        },
      });

      if (!ticket) {
        ticket = await prisma.tickets.create({
          data: data,
        });
      }

      createdTickets.push(ticket);
    }

    const rahul = await prisma.users.findUnique({
      where: {
        email: "rahul@example.com",
      },
    });

    const anu = await prisma.users.findUnique({
      where: {
        email: "anu@example.com",
      },
    });

    const maya = await prisma.users.findUnique({
      where: {
        email: "maya@example.com",
      },
    });

    if (rahul && anu && maya) {
      const assignments = [
        {
          ticket_id: createdTickets[0].id,
          user_id: rahul.id,
        },
        {
          ticket_id: createdTickets[1].id,
          user_id: maya.id,
        },
        {
          ticket_id: createdTickets[2].id,
          user_id: anu.id,
        },
        {
          ticket_id: createdTickets[3].id,
          user_id: maya.id,
        },
        {
          ticket_id: createdTickets[4].id,
          user_id: rahul.id,
        },
      ];

      for (const assignment of assignments) {
        const existingAssignment = await prisma.assignments.findFirst({
          where: {
            ticket_id: assignment.ticket_id,
          },
        });

        if (!existingAssignment) {
          await prisma.assignments.create({
            data: assignment,
          });
        }
      }
    }
  }
}
