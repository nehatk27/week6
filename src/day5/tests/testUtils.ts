import prismaTest from "../db/prismaTest";
import bcrypt from "bcryptjs";

export async function resetTestDatabase() {
  await prismaTest.assignments.deleteMany();
  await prismaTest.status_history.deleteMany();
  await prismaTest.comments.deleteMany();
  await prismaTest.tickets.deleteMany();
  await prismaTest.customers.deleteMany();
  await prismaTest.categories.deleteMany();
  await prismaTest.users.deleteMany();

  await prismaTest.categories.create({
    data: {
      id: 1,
      name: "Technical",
      description: "Technical support",
    },
  });

  const passwordHash = await bcrypt.hash("TestPassword123", 12);

  await prismaTest.users.createMany({
    data: [
      {
        id: 1,
        name: "Maya",
        email: "maya@test.com",
        password_hash: passwordHash,
        role: "AGENT",
      },
      {
        id: 2,
        name: "Admin",
        email: "admin@test.com",
        password_hash: passwordHash,
        role: "ADMIN",
      },
      {
        id: 3,
        name: "Test Customer",
        email: "customer@test.com",
        password_hash: passwordHash,
        role: "CUSTOMER",
      },
      {
        id: 4,
        name: "Second Customer",
        email: "customer2@test.com",
        password_hash: passwordHash,
        role: "CUSTOMER",
      },
    ],
  });

  await prismaTest.customers.createMany({
    data: [
      {
        id: 1,
        user_id: 3,
        name: "Test Customer",
        email: "customer@test.com",
      },
      {
        id: 2,
        user_id: 4,
        name: "Second Customer",
        email: "customer2@test.com",
      },
    ],
  });
}
