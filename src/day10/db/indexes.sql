-- Index 1: Search bookings by employee

EXPLAIN SELECT * FROM bookings WHERE employee_id = 1;

CREATE INDEX idx_bookings_employee_id ON bookings (employee_id);

EXPLAIN SELECT * FROM bookings WHERE employee_id = 1;

-- Index 2: Search bookings by status

EXPLAIN SELECT * FROM bookings WHERE status = 'PENDING';

CREATE INDEX idx_bookings_status ON bookings (status);

EXPLAIN SELECT * FROM bookings WHERE status = 'PENDING';