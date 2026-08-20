--=============================== insert (C) ================================
INSERT INTO
    customers (name, email)
VALUES ('John', 'john@example.com');

--=============================== select / read (R) ================================
--SELECT: open tickets
SELECT * FROM tickets WHERE (status = 'OPEN');

-- SELECT: high-priority tickets
SELECT * FROM tickets WHERE (priority = 'HIGH');

-- SELECT: open + high priority
SELECT *
FROM tickets
WHERE (
        status = 'OPEN'
        AND priority = 'HIGH'
    );

-- SELECT: newest tickets
SELECT * FROM tickets ORDER BY created_at DESC;

-- SELECT: latest 2 tickets
SELECT * FROM tickets ORDER BY created_at DESC LIMIT 2;

--=============================== update (U) ================================
-- UPDATE: change ticket status
UPDATE tickets SET status = 'RESOLVED' WHERE id = 1;

--=============================== delete (D) ================================
-- DELETE: attempt to delete ticket 5
-- Expected: rejected because related records exist
DELETE FROM tickets WHERE id = 5;