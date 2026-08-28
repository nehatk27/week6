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

  await prismaTest.customers.create({
    data: {
      id: 1,
      name: "Test Customer",
      email: "customertest@gmail.com",
    },
  });

  const passwordHash = await bcrypt.hash("TestPassword123", 12);
  await prismaTest.users.create({
    data: {
      id: 1,
      name: "Maya",
      email: "maya@test.com",
      password_hash: passwordHash,
      role: "AGENT",
    },
  });
}
