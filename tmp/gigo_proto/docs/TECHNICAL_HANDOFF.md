# Technical Handoff

## Current State

This package is a cleaned Figma Make export prepared for upload to Amazi.

Verified locally:

- `npm install` completes;
- `npm run build` completes;
- `npm audit` reports `0 vulnerabilities`.

## Cleanup Applied

- Package renamed to `gigo-marketplace-amazi-prototype`.
- `react` and `react-dom` moved from optional peer dependencies into regular runtime dependencies.
- `react-router` updated to `7.18.1`.
- `vite` updated to `6.4.3`.
- `README.md` updated with clearer run instructions.
- Amazi handoff docs added in `docs/`.

## Commands

```bash
npm install
npm run dev
npm run build
npm audit
```

## Structure

```text
src/
  main.tsx
  app/
    App.tsx
    routes.tsx
    components/
      admin/
      employer/
      figma/
      layouts/
      onboarding/
      shared/
      ui/
      worker/
  styles/
```

## Route Entry Points

Routes are defined in `src/app/routes.tsx`.

Main routes include:

- `/`
- `/role-selection`
- `/auth`
- `/worker/home`
- `/worker/map`
- `/worker/catalog`
- `/worker/shift/:id`
- `/worker/my-shifts`
- `/worker/profile`
- `/worker/gamification`
- `/worker/notifications`
- `/worker/shift/:id/confirmation`
- `/worker/shift/:id/completion`
- `/employer/dashboard`
- `/employer/create-shift`
- `/employer/manage-shifts`
- `/employer/shift/:id/applicants`
- `/employer/shift/:id/confirmed`
- `/employer/analytics`
- `/employer/profile`
- `/admin`

## Next Engineering Step

Add a backend/API layer for workers, employers, shifts, applications, assignments, notifications, profile data, analytics, and admin metrics. Keep the current mock-driven visual behavior until the API contract is introduced.
