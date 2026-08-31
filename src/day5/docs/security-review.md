# Day 18: Security and Resilience

## Security Review

The API was reviewed for common security and resilience risks.

### Identified Risks

1. Invalid or malformed request input.
2. Brute-force login attempts.
3. Excessive API requests.
4. Large request bodies causing resource exhaustion.
5. Missing HTTP security headers.
6. Unauthorized browser origins.
7. Unauthorized access to tickets.

## Implemented Protections

- Input validation for request data.
- JWT authentication and role-based authorization.
- Ticket-level access checks.
- Helmet for security headers.
- General API rate limiting.
- Stricter rate limiting for authentication routes.
- CORS configured to block browser origins by default.
- JSON request body size limited to `100kb`.
- JWT access tokens expire after one hour.
- Controlled error responses.

## Tests

Tests were added for:

- Security headers.
- Large request body rejection (`413 Payload Too Large`).
- CORS behaviour.

Existing tests also verify authentication and authorization protections.

## Remaining Limitations

- Rate limiting uses in-memory storage and is not suitable for multiple server instances.
- Trusted frontend origins must be configured when a frontend is added.
- JWT token revocation and refresh tokens are not implemented.
- HTTPS is expected to be handled by the deployment environment.

## Conclusion

The API was hardened against common misuse and failures using validation, authentication, authorization, security headers, rate limiting, CORS, and request size limits.
