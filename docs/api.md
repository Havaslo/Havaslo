# API

## Current State

The project now includes the first employer account backend endpoints for company profile management. The rest of the marketplace entities are still prototype-driven on the frontend.

## Available Endpoints

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/health` | No | Basic health check |
| GET | `/api/health` | No | API-prefixed health check |
| GET | `/api/demo` | No | Demo backend readiness response |
| POST | `/api/auth/login` | No | Creates or restores a user session by phone and role |
| GET | `/api/employer/profile/{user_id}` | No | Returns employer company data, statistics, branding, and locations |
| PUT | `/api/employer/profile/{user_id}` | No | Updates editable company info, description, logo, and header |
| POST | `/api/employer/profile/{user_id}/locations` | No | Creates a new employer location |
| PUT | `/api/employer/profile/{user_id}/locations/{location_id}` | No | Updates an existing employer location |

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

## Employer Profile Contracts

### `GET /api/employer/profile/{user_id}`

Returns:

- company name
- INN
- description
- logo URL
- header URL
- employer statistics populated by the system
- list of company locations with coordinates

### `PUT /api/employer/profile/{user_id}`

Request body:

```json
{
  "company_name": "Coffee Lab",
  "inn": "7701234567",
  "description": "Сеть кофеен с быстрым выходом на смены.",
  "logo_url": "https://...",
  "header_url": "https://..."
}
```

Notes:

- published shifts count is not editable from the form
- joined date on the platform is not editable from the form
- both values are returned as system statistics

### `POST /api/employer/profile/{user_id}/locations`

### `PUT /api/employer/profile/{user_id}/locations/{location_id}`

Request body:

```json
{
  "name": "Coffee Lab Патриаршие",
  "address": "Малая Бронная, 20",
  "latitude": 55.7632,
  "longitude": 37.5931
}
```

## Notes

- The employer profile screen now reads and writes real backend data for company settings and points.
- The admin dashboard remains a frontend-only dashboard prototype for now.