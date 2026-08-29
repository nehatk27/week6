-- Transaction: Reassign ticket 2 to Anu,
-- record the history, and add a system comment.
BEGIN;

-- Update assignee
UPDATE assignments SET user_id = 2 WHERE ticket_id = 2;

-- Record the ticket history
INSERT INTO
    status_history (ticket_id, status, changed_by)
VALUES (2, 'OPEN', 2);

-- Add a system comment
INSERT INTO
    comments (ticket_id, user_id, body)
VALUES (
        2,
        2,
        'Ticket reassigned to Anu'
    );

COMMIT;

-----------------------------------------------------------------
-- Rollback test: deliberately fail the comment insert.
-- All previous changes should be rolled back.

BEGIN;

UPDATE assignments SET user_id = 1 WHERE ticket_id = 2;

INSERT INTO
    status_history (ticket_id, status, changed_by)
VALUES (2, 'OPEN', 1);

-- Deliberate failure: user 999 does not exist.
INSERT INTO
    comments (ticket_id, user_id, body)
VALUES (
        2,
        999,
        'Ticket reassigned to Rahul'
    );

ROLLBACK;