# Support Ticket API

A REST API built with Node.js, TypeScript, Express, PostgreSQL and Prisma.

## Setup

```bash
npm install
```

Create a `.env` file based on `.env.example`.

## Run

```bash
npm run dev src/day5/server.ts
```

Server:

http://localhost:3000

## Swagger Documentation

After starting the server:

http://localhost:3000/api-docs

## Test

```bash
npm test
```

## Build

```bash
npm run build
```

# API Endpoints

## Health

| Method | Endpoint  | Purpose                       |
| ------ | --------- | ----------------------------- |
| GET    | `/health` | Check API and database health |

## Authentication

| Method | Endpoint         | Purpose               |
| ------ | ---------------- | --------------------- |
| POST   | `/auth/register` | Register a new user   |
| POST   | `/auth/login`    | Login and receive JWT |
| GET    | `/auth/me`       | Get current user      |

## Tickets

| Method | Endpoint              | Purpose       |
| ------ | --------------------- | ------------- |
| POST   | `/tickets`            | Create ticket |
| GET    | `/tickets`            | List tickets  |
| GET    | `/tickets/:id`        | Get ticket    |
| PATCH  | `/tickets/:id/status` | Update status |
| PATCH  | `/tickets/:id/assign` | Assign ticket |
| DELETE | `/tickets/:id`        | Delete ticket |

# Authentication

Protected routes require a JWT token:

```http
Authorization: Bearer <token>
```

# Ticket Query Parameters

`GET /tickets` supports:

- `page`
- `pageSize`
- `status`
- `priority`
- `assignee`
- `search`
- `sortField`
- `sortDirection`

Example:

```text
GET /tickets?page=1&pageSize=10&priority=high
```

# Ticket Values

## Status

- `open`
- `in-progress`
- `resolved`

## Priority

- `high`
- `medium`
- `low`

# Security

The API includes:

- Helmet security headers
- CORS configuration
- Request body size limit
- Rate limiting
- JWT authentication
- Role-based authorization
- Centralized error handling

# Roles

## USER

A newly registered user.

A USER can have a linked customer profile in the `customers` table.

## CUSTOMER

Can:

- Create own tickets
- View own tickets

Cannot:

- Update ticket status
- Assign tickets
- Delete tickets

## AGENT

Can:

- View assigned tickets
- Update assigned tickets

Cannot:

- Assign tickets
- Delete tickets

## ADMIN

Can:

- View all tickets
- Update all tickets
- Assign tickets
- Delete tickets

# Database

Prisma is used as the ORM with PostgreSQL.

## Generate Prisma Client

```bash
npx prisma generate
```

## Migration Status

```bash
npx prisma migrate status
```

## Create Migration

```bash
npx prisma migrate dev --name <migration-name>
```

## Seed Database

```bash
npx prisma db seed
```

## Prisma Studio

```bash
npx prisma studio
```

# Environment Variables

Required variables:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/support_ticket_db"

TEST_DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/support_ticket_test_db"

JWT_SECRET="your-secret-key"
```

Do not commit `.env`.
