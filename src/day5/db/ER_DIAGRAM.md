# Support Ticket System - ER Diagram

```mermaid
erDiagram

    users {
        INTEGER id PK
        TEXT name
        TEXT email UK
        TEXT role
        TIMESTAMP created_at
    }

    customers {
        INTEGER id PK
        TEXT name
        TEXT email UK
        TIMESTAMP created_at
    }

    categories {
        INTEGER id PK
        TEXT name UK
        TEXT description
    }

    tickets {
        INTEGER id PK
        INTEGER customer_id FK
        INTEGER category_id FK
        TEXT title
        TEXT description
        TEXT status
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    comments {
        INTEGER id PK
        INTEGER ticket_id FK
        INTEGER user_id FK
        TEXT body
        TIMESTAMP created_at
    }

    assignments {
        INTEGER id PK
        INTEGER ticket_id FK
        INTEGER user_id FK
        TIMESTAMP assigned_at
    }

    status_history {
        INTEGER id PK
        INTEGER ticket_id FK
        TEXT status
        INTEGER changed_by FK
        TIMESTAMP changed_at
    }

    customers ||--o{ tickets : raises
    categories ||--o{ tickets : classifies

    tickets ||--o{ comments : has
    users ||--o{ comments : writes

    tickets ||--o{ assignments : has
    users ||--o{ assignments : assigned_to

    tickets ||--o{ status_history : has
    users ||--o{ status_history : changes
```