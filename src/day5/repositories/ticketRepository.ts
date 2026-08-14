import fs from "node:fs/promises";

export interface Ticket {
  id: number;
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
  status: "open" | "in-progress" | "resolved";
  assignee?: string;
}

const FILE_PATH = "./tickets.json";

export async function readTickets(): Promise<Ticket[]> {
  try {
    const data = await fs.readFile(FILE_PATH, "utf8");
    return JSON.parse(data) as Ticket[];
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return [];
    }
    throw error;
  }
}

export async function writeTickets(tickets: Ticket[]): Promise<void> {
  const data = JSON.stringify(tickets, null, 2);
  await fs.writeFile(FILE_PATH, data, "utf8");
}
