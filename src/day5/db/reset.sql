TRUNCATE TABLE status_history,
assignments,
comments,
tickets,
categories,
customers,
users
RESTART IDENTITY CASCADE;