INSERT INTO
    users (name, email, role)
VALUES (
        'Rahul',
        'rahul@example.com',
        'agent'
    ),
    (
        'Anu',
        'anu@example.com',
        'agent'
    ),
    (
        'Maya',
        'maya@example.com',
        'admin'
    );

INSERT INTO
    customers (name, email)
VALUES ('Aami', 'aami@gmail.com'),
    ('Adhil', 'adhil@gmail.com'),
    ('Mufi', 'mufi@gmail.com');

INSERT INTO
    categories (name, description)
VALUES (
        'Technical',
        'Technical issues'
    ),
    (
        'Billing',
        'Payment and billing issues'
    ),
    (
        'Account',
        'Account-related issues'
    );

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
        1,
        1,
        'Cannot login',
        'Unable to log into the account',
        'HIGH',
        'OPEN'
    ),
    (
        1,
        2,
        'Payment failed',
        'Payment fails during checkout',
        'HIGH',
        'OPEN'
    ),
    (
        2,
        1,
        'API Error',
        'API return an unexpected error',
        'MEDIUM',
        'IN_PROGRESS'
    ),
    (
        2,
        3,
        'Update email',
        'Customer wants to change email',
        'LOW',
        'OPEN'
    ),
    (
        3,
        2,
        'Refund request',
        'Customer requested a refund',
        'HIGH',
        'RESOLVED'
    );

INSERT INTO
    assignments (ticket_id, user_id)
VALUES (1, 1),
    (1, 2),
    (2, 1),
    (3, 2),
    (4, 3),
    (5, 1);

INSERT INTO
    comments (ticket_id, user_id, body)
VALUES (
        1,
        1,
        'Investigating the login issue.'
    ),
    (
        1,
        2,
        'Authentication service looks normal.'
    ),
    (
        2,
        1,
        'Checking the payment logs.'
    ),
    (
        3,
        2,
        'Investigating the API error.'
    );

INSERT INTO
    status_history (ticket_id, status, changed_by)
VALUES (1, 'OPEN', 1),
    (2, 'OPEN', 1),
    (3, 'OPEN', 2),
    (3, 'IN_PROGRESS', 2),
    (4, 'OPEN', 3),
    (5, 'OPEN', 1),
    (5, 'RESOLVED', 1);