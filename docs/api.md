# API

## Current State

The project currently ships as a frontend prototype served by FastAPI. No domain API endpoints for marketplace entities are implemented yet.

## Available Endpoints

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/health` | No | Basic health check |
| GET | `/api/health` | No | API-prefixed health check |
| GET | `/api/demo` | No | Demo backend readiness response |

## Planned API Surface

Future iterations should add endpoints for:

- workers
- employers
- shifts
- applications
- assignments
- notifications
- profile progress
- analytics
- admin marketplace metrics

## Notes

- The current UI behavior is mock-driven and ready for replacement with real API contracts
- The admin dashboard remains a frontend-only dashboard prototype for now