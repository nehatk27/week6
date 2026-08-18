-- Transaction 2

BEGIN;

UPDATE bookings SET status = 'APPROVED' WHERE id = 1;

INSERT INTO
    approvals (
        booking_id,
        approved_by,
        decision
    )
VALUES (1, 2, 'APPROVED');

COMMIT;

-- Transaction 2

BEGIN;

UPDATE bookings SET status = 'APPROVED' WHERE id = 4;

-- Deliberate failure: employee 999 does not exist
INSERT INTO
    approvals (
        booking_id,
        approved_by,
        decision
    )
VALUES (4, 999, 'APPROVED');

ROLLBACK;