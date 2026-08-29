-- Ticket count by status and assignee.
SELECT u.name, t.status, COUNT(*) AS ticket_count
FROM
    users u
    JOIN assignments a ON u.id = a.user_id
    JOIN tickets t ON a.ticket_id = t.id
GROUP BY
    u.name,
    t.status;

-- Customers with more than five open tickets.
SELECT c.name, COUNT(*) AS no_of_tickets
FROM customers c
    JOIN tickets t ON c.id = t.customer_id
WHERE
    status = 'OPEN'
GROUP BY
    c.name
HAVING
    COUNT(*) > 5;

-- Users with no assigned tickets.
SELECT u.name, COUNT(a.id) AS no_of_tickets
FROM users u
    LEFT JOIN assignments a ON u.id = a.user_id
GROUP BY
    u.name
HAVING
    COUNT(a.id) = 0;

-- Oldest unresolved ticket.
SELECT t.title, t.status, t.created_at
FROM tickets t
WHERE
    status IN ('OPEN', 'IN_PROGRESS')
ORDER BY t.created_at ASC
LIMIT 1;

-- Oldest unresolved ticket using aggregate functions(MIN)
SELECT t.title, t.status, t.created_at
FROM tickets t
WHERE
    t.created_at = (
        SELECT MIN(created_at)
        FROM tickets
        WHERE
            status IN ('OPEN', 'IN_PROGRESS')
    );

-- Counts by category and priority.
SELECT c.name AS category_name, t.priority, COUNT(*)
FROM categories c
    JOIN tickets t ON c.id = t.category_id
GROUP BY
    c.name,
    t.priority;