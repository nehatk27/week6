import prisma from "./prisma";
import prismaTest from "./prismaTest";

const db = process.env.NODE_ENV === "test" ? prismaTest : prisma;
export default db;
