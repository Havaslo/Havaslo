# Admin Marketplace Oversight

## Goal
Allow a platform administrator to monitor high-level marketplace health and inspect operational areas from a dedicated admin dashboard.

## Actors
- Admin

## Preconditions
- The admin route `/admin` is available
- The frontend production build is served successfully

## Steps

1. User opens `/admin`
2. System loads the admin dashboard shell
3. User views overview metrics for users, companies, shifts, and complaints
4. User opens internal dashboard sections such as analytics, users, companies, shifts, complaints, reviews, or library management
5. System updates the visible panel content within the dashboard
6. In the Library section, user manages professions, complaint types, and worker achievements used in product forms, filters, and gamification surfaces
7. User returns to the main application when needed

## Postconditions
- The admin can access operational marketplace monitoring from a dedicated route
- The admin dashboard remains separate from worker and employer flows

## Edge Cases
- User opens `/admin` directly without first visiting the main app
- User uses the mobile dashboard menu instead of the desktop sidebar

## Notes
- The admin experience is intentionally dashboard-oriented rather than mobile tab-based