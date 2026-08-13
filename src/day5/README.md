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
