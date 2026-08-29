# Support Ticket API

A file-backed REST API built with Node.js, TypeScript and Express.

## Setup

```
npm install
```

## Run

```
npm run dev <pathname>
```

Server:

[http://localhost:3000](http://localhost:3000)

## Test

```
npm test
```

## Build

```
npm run build
```

## API Endpoints

| Method | Endpoint              | Purpose       |
| ------ | --------------------- | ------------- |
| GET    | `/health`             | Health check  |
| POST   | `/tickets`            | Create ticket |
| GET    | `/tickets`            | List tickets  |
| GET    | `/tickets/:id`        | Get ticket    |
| PATCH  | `/tickets/:id/status` | Update status |
| PATCH  | `/tickets/:id/assign` | Assign ticket |
| DELETE | `/tickets/:id`        | Delete ticket |

## API Examples

### Create Ticket

**POST** `/tickets`

Content-Type: `application/json`

```json
{
  "title": "Unable to login",
  "description": "Login fails with an error",
  "priority": "high"
}
```

### Update status

**PATCH** `/tickets/1/status`

Content-Type: `application/json`

```json
{
  "status": "resolved"
}
```

### Assign ticket

**PATCH** `/tickets/1/assign`

Content-Type: `application/json`

```json
{
  "assignee": "Neha"
}
```

# Prisma & Database

Prisma is used as the ORM to interact with the PostgreSQL database.

## Prisma Setup

```bash
npm install prisma @types/node @types/pg --save-dev
npm install @prisma/client @prisma/adapter-pg pg dotenv
```

## Database Connection

Set the database URL in `.env`:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/support_ticket_db"
```

Do not commit `.env`.

## Introspect Existing Database

Pull the existing PostgreSQL structure into Prisma:

```bash
npx prisma db pull
```

This updates `prisma/schema.prisma` with the existing tables, relationships, indexes and constraints.

## Baseline Existing Database

Since the database existed before Prisma was introduced, it was baselined:

```bash
mkdir -p prisma/migrations/0_init
```

```bash
npx prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script > prisma/migrations/0_init/migration.sql
```

Review the generated SQL, then mark the migration as already applied:

```bash
npx prisma migrate resolve --applied 0_init
```

## Generate Prisma Client

```bash
npx prisma generate
```

The generated client is placed in:

```text
src/generated/prisma/
```

This directory is generated automatically and is not committed.

## Migration Commands

Check migration status:

```bash
npx prisma migrate status
```

Create and apply a new migration after changing `schema.prisma`:

```bash
npx prisma migrate dev --name <migration-name>
```

For example:

```bash
npx prisma migrate dev --name add_ticket_due_date
```

This creates the migration, generates the SQL, applies it to the development database and regenerates Prisma Client.

Always inspect the generated `migration.sql` before committing it.

Apply existing migrations:

```bash
npx prisma migrate deploy
```

## Seed Data

The seed script is located at:

```text
prisma/seed.ts
```

It creates initial/sample customers, categories, users, tickets and assignments.

Run it with:

```bash
npx prisma db seed
```

The seed command is configured in `prisma.config.ts`.

## Prisma Studio

View and manage database records using Prisma Studio:

```bash
npx prisma studio
```

## PostgreSQL

Connect directly to the database:

```bash
sudo -u postgres psql -d support_ticket_db
```

Example:

```sql
SELECT * FROM customers;
SELECT * FROM categories;
SELECT * FROM users;
SELECT * FROM tickets;
SELECT * FROM assignments;
```

## Database Development Workflow

For future schema changes:

1. Modify `prisma/schema.prisma`.
2. Create a migration:

```bash
npx prisma migrate dev --name <migration-name>
```

3. Inspect the generated `migration.sql`.
4. Check migration status:

```bash
npx prisma migrate status
```

5. Prisma Client is regenerated automatically by `migrate dev`. It can also be generated manually:

```bash
npx prisma generate
```

6. Run the seed script if required:

```bash
npx prisma db seed
```

7. Run tests:

```bash
npm test
```

## Prisma Structure

```text
prisma/
├── schema.prisma
├── seed.ts
└── migrations/
    └── 0_init/
        └── migration.sql

prisma.config.ts
```

The project uses PostgreSQL's default `public` schema, so `@@schema(...)` is not required.


# Permission Matrix
CUSTOMER
- Create own tickets
- View own tickets
- Cannot update status
- Cannot assign
- Cannot delete

AGENT
- View assigned tickets
- Update assigned tickets
- Cannot assign
- Cannot delete

ADMIN
- View all tickets
- Update all tickets
- Assign tickets
- Delete tickets
- Manage users
