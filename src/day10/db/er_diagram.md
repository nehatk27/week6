# Employee Equipment System - ER Diagram

```mermaid

erDiagram
    employee ||--o{ bookings : "makes"
    equipment ||--o{ bookings : "is_booked"
    categories ||--o{ equipment : "contains"
    bookings ||--o| approvals : "has"
    employee ||--o{ approvals : "reviews"
    equipment ||--o{ maintenance : "has"

    employee {
        integer id PK
        string name
        string email UK
        timestamp created_at
    }

    categories {
        integer id PK
        string name UK
    }

    equipment {
        integer id PK
        string name
        string type
        integer category_id FK
    }

    bookings {
        integer id PK
        integer employee_id FK
        integer equipment_id FK
        timestamp created_at
        timestamp start_at
        timestamp end_at
        string status
    }

    approvals {
        integer id PK
        integer booking_id FK
        integer approved_by FK
        string decision
        timestamp approved_at
    }

    maintenance {
        integer id PK
        integer equipment_id FK
        string issue
        string status
        timestamp maintenance_start_at
        timestamp maintenance_end_at
    }
```
