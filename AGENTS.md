# Project Name

GIGO Marketplace App

# Description

GIGO is a mobile-first marketplace for shift work where local businesses publish temporary jobs and nearby workers discover, apply for, confirm, and complete them. The current project preserves a production-style interactive prototype with separate worker, employer, and admin experiences, ready for the next phase of backend and API integration.

# Key Features

- Mobile onboarding, role selection, and authentication entry flow
- Separate worker flow for discovering shifts, viewing details, tracking active work, earnings, notifications, and profile progress
- Separate employer flow for creating shifts, reviewing applicants, confirming workers, managing listings, and viewing analytics
- Admin dashboard at `/admin` for platform overview, moderation, complaints, reviews, companies, shifts, and users
- Preserved prototype navigation and visual system imported from the handoff package

# Target Audience

The product is intended for two-sided local labor marketplaces: temporary workers who want fast access to nearby paid shifts, and businesses that need reliable short-term staffing. A third internal audience is platform operators who monitor activity, moderation, and marketplace health.

# User Roles

- **Worker** — browses nearby shifts, reviews shift details, confirms participation, tracks current and past shifts, views progress, and manages profile activity
- **Employer** — creates and manages shifts, reviews applicants, confirms workers, monitors fulfillment, and checks analytics
- **Admin** — oversees the marketplace, tracks performance metrics, reviews complaints and reviews, and monitors users, companies, and shifts

# Stacks

- React + TypeScript + Vite
- Tailwind CSS v4
- shadcn-style UI primitives with Radix
- Lucide icons
- FastAPI backend shell for future `/api` integration and SPA hosting

# Architecture Overview

The project uses the standard Amazi Vite + React + FastAPI split: FastAPI serves health/API endpoints and the built React SPA, while the frontend contains the full mobile-first prototype experience. At this stage, the product is primarily a frontend prototype with preserved route flow and mock-driven UI, structured to support future extraction into maintainable feature areas and backend-connected data flows.

# Project Directory Structure

- `frontend/` — React application that contains the imported mobile marketplace prototype and build configuration
  - `src/` — application source including route entry points, worker/employer/admin screens, shared UI primitives, and app styles
  - `public/` — static public assets copied directly by Vite when needed
  - `dist/` — production build output served by FastAPI after frontend build
  - `package.json` — frontend dependencies and scripts for local development and production build
  - `vite.config.ts` — Vite configuration with Amazi alias and environment setup
- `backend/` — FastAPI app shell for health checks, future API endpoints, database access, and SPA serving
  - `app/` — backend source code including FastAPI entrypoint, config, API routes, database helpers, and service layers
  - `migrations/` — SQL migrations for future marketplace entities and schema changes
  - `schemas/` — database DDL reference files for current and future data model documentation
  - `scripts/` — utility scripts such as migration runner
  - `tests/` — backend automated tests
- `docs/` — product and implementation documentation for flows, UI, API plans, integrations, and design system
  - `flows/` — user flow descriptions for worker, employer, admin, and onboarding journeys
  - `ui/` — catalog of pages and key reusable interface components
  - `integrations/` — future third-party integration notes; currently no active integrations
  - `design-system.md` — design rationale for the mobile-first marketplace interface
  - `api.md` — current public backend surface and future API direction
- `README.md` — project overview and local run guidance

# Integrations

None

# Documentation

- [Flows](docs/flows/index.md)
- [Design system](docs/design-system.md)
- [User Interface](docs/ui/index.md)
- [API](docs/api.md)
- [CLI](docs/cli.md)
- [Integrations](docs/integrations/index.md)