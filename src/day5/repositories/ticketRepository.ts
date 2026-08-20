import pool from "../db/database";
export interface Ticket {
  id: number;
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
  status: "open" | "in-progress" | "resolved";
  assignee?: string;
}

// const FILE_PATH = "./tickets.json";

export async function findAllTickets(): Promise<Ticket[]> {
  const result = await pool.query(`
    SELECT
      t.id,
      t.title,
      t.description,
      LOWER(t.priority) AS priority,
      LOWER(REPLACE(t.status, '_', '-')) AS status,
      u.name AS assignee
    FROM tickets t
    LEFT JOIN assignments a
      ON t.id = a.ticket_id
    LEFT JOIN users u
      ON a.user_id = u.id
  `);

  return result.rows;
}

export async function findTicketById(id: number): Promise<Ticket | null> {
  const result = await pool.query(
    `
    SELECT
      t.id,
      t.title,
      t.description,
      LOWER(t.priority) AS priority,
      LOWER(REPLACE(t.status, '_', '-')) AS status,
      u.name AS assignee
    FROM tickets t
    LEFT JOIN assignments a
      ON t.id = a.ticket_id
    LEFT JOIN users u
      ON a.user_id = u.id
    WHERE t.id = $1
    `,
    [id],
  );

  return result.rows[0] ?? null;
}

export async function createTicketInDb(
  customerId: number,
  categoryId: number,
  title: string,
  description: string,
  priority: "high" | "medium" | "low",
  assignee?: string,
): Promise<Ticket> {
  const result = await pool.query(
    `
    INSERT INTO tickets (
      customer_id,
      category_id,
      title,
      description,
      priority,
      status
    )
    VALUES ($1, $2, $3, $4, UPPER($5), 'OPEN')
    RETURNING
      id,
      title,
      description,
      LOWER(priority) AS priority,
      LOWER(REPLACE(status, '_', '-')) AS status
    `,
    [customerId, categoryId, title, description, priority],
  );

  return {
    ...result.rows[0],
    assignee,
  };
}

export async function updateTicketStatusInDb(
  id: number,
  status: "open" | "in-progress" | "resolved",
): Promise<Ticket | null> {
  const result = await pool.query(
    `
    UPDATE tickets
    SET
      status = UPPER(REPLACE($2, '-', '_')),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $1
    RETURNING
      id,
      title,
      description,
      LOWER(priority) AS priority,
      LOWER(REPLACE(status, '_', '-')) AS status
    `,
    [id, status],
  );
  return result.rows[0] ?? null;
}

export async function assignTicketInDb(
  ticketId: number,
  assignee: string,
): Promise<Ticket | null> {
  const result = await pool.query(
    `
    UPDATE assignments
    SET user_id = (
      SELECT id
      FROM users
      WHERE name = $2
    )
    WHERE ticket_id = $1
    RETURNING ticket_id
    `,
    [ticketId, assignee],
  );
  if (result.rowCount === 0) {
    return null;
  }
  return findTicketById(ticketId);
}

export async function deleteTicketInDb(id: number): Promise<Ticket | null> {
  const result = await pool.query(
    `
    DELETE FROM tickets
    WHERE id = $1
    RETURNING
      id,
      title,
      description,
      LOWER(priority) AS priority,
      LOWER(REPLACE(status, '_', '-')) AS status
    `,
    [id],
  );
  return result.rows[0] ?? null;
}

// findAllTickets().then((tickets) => {
//   console.log(tickets);
// });
