import db from "../db/dbClient";

export async function findUserByEmail(email: string) {
  return db.users.findUnique({
    where: {
      email: email,
    },
  });
}

export async function createUserInDb(
  name: string,
  email: string,
  passwordHash: string,
) {
  return await db.users.create({
    data: {
      name: name,
      email: email,
      password_hash: passwordHash,
      role: "USER",
    },
  });
}

export async function findUserById(id: number) {
  return db.users.findUnique({
    where: {
      id: id,
    },
  });
}
