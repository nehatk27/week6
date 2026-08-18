-- List all equipments with its category name
SELECT e.name as equipment, e.type, c.name AS category
FROM equipment e
    JOIN categories c ON (c.id = e.category_id);

--      equipment      |   type    |   category
-- --------------------+-----------+--------------
--  Dell Laptop        | Laptop    | Electronics
--  MacBook            | Laptop    | Electronics
--  Canon Camera       | Camera    | Photography
--  Sony Camera        | Camera    | Photography
--  Epson Projector    | Projector | Presentation
--  Conference Speaker | Speaker   | Presentation
--
--

-- Show all bookings with the employee name, equipment name, booking status, start date, and end date.
SELECT em.name as employee, e.name as equipment, b.status, b.start_at, b.end_at
FROM
    bookings b
    JOIN equipment e ON e.id = b.equipment_id
    JOIN employees em ON em.id = b.employee_id;

--  employee |     equipment      |  status   |      start_at       |       end_at
-- ----------+--------------------+-----------+---------------------+---------------------
--  Neha     | Dell Laptop        | PENDING   | 2026-01-05 00:00:00 | 2026-01-10 00:00:00
--  Neha     | MacBook            | APPROVED  | 2026-01-10 00:00:00 | 2026-01-15 00:00:00
--  Aami     | Sony Camera        | APPROVED  | 2026-01-12 00:00:00 | 2026-01-18 00:00:00
--  Aami     | Conference Speaker | PENDING   | 2026-01-20 00:00:00 | 2026-01-22 00:00:00
--  Anu      | MacBook            | REJECTED  | 2026-02-01 00:00:00 | 2026-02-05 00:00:00
--  Anu      | Sony Camera        | CANCELLED | 2026-02-10 00:00:00 | 2026-02-12 00:00:00
--  Anu      | Canon Camera       | APPROVED  | 2026-02-15 00:00:00 | 2026-02-20 00:00:00
--  Neha     | Dell Laptop        | APPROVED  | 2026-03-01 00:00:00 | 2026-03-05 00:00:00
--
--

-- Find all currently approved bookings.
SELECT em.name as employee, e.name as equipment, b.start_at, b.end_at
FROM
    bookings b
    JOIN equipment e ON e.id = b.equipment_id
    JOIN employees em ON em.id = b.employee_id
WHERE
    b.status = 'APPROVED';

--  employee |  equipment   |      start_at       |       end_at
-- ----------+--------------+---------------------+---------------------
--  Neha     | Dell Laptop  | 2026-03-01 00:00:00 | 2026-03-05 00:00:00
--  Neha     | MacBook      | 2026-01-10 00:00:00 | 2026-01-15 00:00:00
--  Anu      | Canon Camera | 2026-02-15 00:00:00 | 2026-02-20 00:00:00
--  Aami     | Sony Camera  | 2026-01-12 00:00:00 | 2026-01-18 00:00:00
--
--

-- Find employees who have made more than one booking
SELECT em.name AS employee, COUNT(b.id) AS booking_count
FROM employees em
    JOIN bookings b ON em.id = b.employee_id
GROUP BY
    em.name
HAVING
    COUNT(b.id) > 1;

--  employee | booking_count
-- ----------+---------------
--  Neha     |             3
--  Anu      |             3
--  Aami     |             2
--
--

-- Find equipment that has never been booked.
SELECT e.name AS equipment, e.type
FROM equipment e
    LEFT JOIN bookings b ON b.equipment_id = e.id
WHERE
    b.id IS NULL;

--     equipment    |   type
-- -----------------+-----------
--  Epson Projector | Projector
--
--

-- Find all equipment currently under maintenance.
SELECT e.name as equipment, e.type, m.status
FROM equipment e
    JOIN maintenance m ON e.id = m.equipment_id
WHERE
    m.status IN ('PENDING', 'IN_PROGRESS');

--      equipment      |  type   |   status
-- --------------------+---------+-------------
--  Dell Laptop        | Laptop  | PENDING
--  Sony Camera        | Camera  | IN_PROGRESS
--  Conference Speaker | Speaker | PENDING
--
--

-- Show each category and the number of equipment items in it.
SELECT c.name as category, COUNT(*)
FROM categories c
    JOIN equipment e ON c.id = e.category_id
GROUP BY
    c.name;

--    category   | count
-- --------------+-------
--  Electronics  |     2
--  Photography  |     2
--  Presentation |     2
--
--

-- Find employees who have never made a booking.
SELECT em.name as employee, em.email
FROM employees em
    LEFT JOIN bookings b ON em.id = b.employee_id
WHERE
    b.id IS NULL;

--  employee |     email
-- ----------+----------------
--  Maya     | maya@gmail.com
--
--

-- Find the most frequently booked equipment.
SELECT e.name as equipment, COUNT(b.id) as booking_count
FROM equipment e
    JOIN bookings b ON e.id = b.equipment_id
GROUP BY
    e.name
ORDER BY booking_count DESC
LIMIT 1;

--   equipment  | booking_count
-- -------------+---------------
--  Sony Camera |             2
--
--

-- Show each employee's total number of bookings and the number of approved bookings.
SELECT
    em.name as employee,
    COUNT(b.id) as total_bookings,
    COUNT(b.id) FILTER (
        WHERE
            b.status = 'APPROVED'
    ) AS approved_bookings
FROM employees em
    LEFT JOIN bookings b ON em.id = b.employee_id
GROUP BY
    em.name
ORDER BY total_bookings DESC, em.name ASC;

--  employee | total_bookings | approved_bookings
-- ----------+----------------+-------------------
--  Anu      |              3 |                 1
--  Neha     |              3 |                 2
--  Aami     |              2 |                 1
--  Maya     |              0 |                 0