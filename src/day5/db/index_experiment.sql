-- Query used for the index experiment
SELECT * FROM tickets WHERE customer_id = 1;

--  id | customer_id | category_id |     title      |          description           |  status  |         created_at         |         updated_at         | priority
-- ----+-------------+-------------+----------------+--------------------------------+----------+----------------------------+----------------------------+----------
--   2 |           1 |           2 | Payment failed | Payment fails during checkout  | OPEN     | 2026-08-14 10:58:41.556113 | 2026-08-14 10:58:41.556113 | HIGH
--   1 |           1 |           1 | Cannot login   | Unable to log into the account | RESOLVED | 2026-08-14 10:58:41.556113 | 2026-08-14 10:58:41.556113 | HIGH
-- (2 rows)
--
--

-- EXPLAIN before/after index
EXPLAIN SELECT * FROM tickets WHERE customer_id = 1;

--                         QUERY PLAN
-- ----------------------------------------------------------
--  Seq Scan on tickets  (cost=0.00..15.50 rows=2 width=156)
--    Filter: (customer_id = 1)
-- (2 rows)
--
--

-- Index justified by the customer_id search condition
CREATE INDEX idx_tickets_customer_id ON tickets (customer_id);

-- EXPLAIN after index
EXPLAIN SELECT * FROM tickets WHERE customer_id = 1;
--                        QUERY PLAN
-- ---------------------------------------------------------
--  Seq Scan on tickets  (cost=0.00..1.06 rows=1 width=156)
--    Filter: (customer_id = 1)
-- (2 rows)