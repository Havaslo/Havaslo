# Prompt for Amazi

Create a new working project from the attached GIGO Marketplace App Prototype source package.

## Context

GIGO is a mobile-first marketplace that connects businesses with local short-term workers. The prototype was generated in Figma Make and exported as a Vite + React + TypeScript application.

The current prototype already includes screens for:

- onboarding;
- role selection and auth;
- worker home;
- worker map;
- shift catalog;
- shift detail;
- worker shifts;
- worker profile;
- gamification;
- worker notifications;
- shift confirmation and completion;
- employer dashboard;
- creating and managing shifts;
- applicants;
- confirmed shift view;
- employer analytics;
- company profile;
- admin dashboard.

## Main Goal

Import the existing React prototype, preserve the visual design and route flow, and turn it into a maintainable Amazi project that can be iterated on further.

## Technical Stack

- React 18;
- TypeScript;
- Vite;
- Tailwind CSS;
- MUI packages included by the Figma Make export;
- Radix/shadcn-style UI primitives;
- `react-router` for screen navigation.

## First Tasks

1. Install dependencies with `npm install`.
2. Verify `npm run build`.
3. Keep the current visual system and route structure intact.
4. Do not replace the prototype with a generic landing page.
5. Keep the mobile app experience as the primary viewport.
6. Split large screens into smaller maintainable components only when useful.
7. Prepare the project for future backend integration.

## Important Product Requirements

- Worker and employer flows must remain separate.
- The worker flow should focus on discovering nearby shifts, applying/confirming work, tracking earnings, and profile progress.
- The employer flow should focus on creating shifts, reviewing applicants, confirming workers, and viewing analytics.
- The admin dashboard should remain available at `/admin`.
- Keep the UI practical and app-like rather than marketing-oriented.

## Expected Result

The imported Amazi project should:

- open the current prototype successfully;
- preserve the existing navigation;
- pass production build;
- be ready for the next phase: replacing mock/static state with real API-backed entities.
