INSERT INTO
    employees (name, email)
VALUES ('Neha', 'neha@gmail.com'),
    ('Aami', 'aami@gmail.com'),
    ('Anu', 'anu@gmail.com'),
    ('Maya', 'maya@gmail.com');

INSERT INTO
    categories (name)
VALUES ('Electronics'),
    ('Photography'),
    ('Presentation');

INSERT INTO
    equipment (name, type, category_id)
VALUES ('Dell Laptop', 'Laptop', 1),
    ('MacBook', 'Laptop', 1),
    ('Canon Camera', 'Camera', 2),
    ('Sony Camera', 'Camera', 2),
    (
        'Epson Projector',
        'Projector',
        3
    ),
    (
        'Conference Speaker',
        'Speaker',
        3
    );

INSERT INTO
    bookings (
        employee_id,
        equipment_id,
        start_at,
        end_at,
        status
    )
VALUES (
        1,
        1,
        '2026-01-05',
        '2026-01-10',
        'PENDING'
    ),
    (
        1,
        2,
        '2026-01-10',
        '2026-01-15',
        'APPROVED'
    ),
    (
        2,
        4,
        '2026-01-12',
        '2026-01-18',
        'APPROVED'
    ),
    (
        2,
        6,
        '2026-01-20',
        '2026-01-22',
        'PENDING'
    ),
    (
        3,
        2,
        '2026-02-01',
        '2026-02-05',
        'REJECTED'
    ),
    (
        3,
        4,
        '2026-02-10',
        '2026-02-12',
        'CANCELLED'
    ),
    (
        3,
        3,
        '2026-02-15',
        '2026-02-20',
        'APPROVED'
    ),
    (
        1,
        1,
        '2026-03-01',
        '2026-03-05',
        'APPROVED'
    );

-- Pending/cancelled bookings intentionally have no approval.
INSERT INTO
    approvals (
        booking_id,
        approved_by,
        decision
    )
VALUES (2, 2, 'APPROVED'),
    (3, 1, 'APPROVED'),
    (5, 2, 'REJECTED'),
    (7, 1, 'APPROVED'),
    (8, 2, 'APPROVED');

INSERT INTO
    maintenance (
        equipment_id,
        issue,
        status,
        maintenance_start_at,
        maintenance_end_at
    )
VALUES (
        1,
        'Battery replacement',
        'COMPLETED',
        '2026-01-02',
        '2026-01-04'
    ),
    (
        1,
        'Screen repair',
        'PENDING',
        '2026-03-10',
        '2026-03-12'
    ),
    (
        4,
        'Camera lens issue',
        'IN_PROGRESS',
        '2026-02-05',
        '2026-02-08'
    ),
    (
        6,
        'Low sound',
        'PENDING',
        '2026-02-20',
        '2026-02-22'
    ),
    (
        3,
        'Battery issue',
        'COMPLETED',
        '2026-01-20',
        '2026-01-22'
    );