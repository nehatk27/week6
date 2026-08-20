-- Invalid priority: CHECK constraint ('URGENT' is not applicable)
INSERT INTO
    tickets (
        customer_id,
        category_id,
        title,
        description,
        priority,
        status
    )
VALUES (
        3,
        3,
        'New issue',
        'Unable to log into the old account',
        'URGENT',
        'OPEN'
    );
-- ERROR:  new row for relation "tickets" violates check constraint "tickets_priority_check"
-- DETAIL:  Failing row contains (6, 3, 3, New issue, Unable to log into the old account, OPEN, 2026-08-14 11:56:40.424128, 2026-08-14 11:56:40.424128, URGENT).

-- added existing email(email is having UNIQUE property)
INSERT INTO
    users (name, email, role)
VALUES (
        'Arya',
        'rahul@example.com',
        'agent'
    );

-- ERROR:  duplicate key value violates unique constraint "users_email_key"
-- DETAIL:  Key (email)=(rahul@example.com) already exists.

-- not null constraint
INSERT INTO
    customers (name, email)
VALUES (NULL, 'test@example.com');
-- ERROR:  null value in column "name" of relation "customers" violates not-null constraint
-- DETAIL:  Failing row contains (5, null, test@example.com, 2026-08-14 12:02:32.783859).

-- foreign key constraint
INSERT INTO
    tickets (
        customer_id,
        category_id,
        title,
        description,
        priority
    )
VALUES (
        999,
        1,
        'Invalid customer',
        'Testing foreign key',
        'HIGH'
    );
-- ERROR:  insert or update on table "tickets" violates foreign key constraint "tickets_customer_id_fkey"
-- DETAIL:  Key (customer_id)=(999) is not present in table "customers".