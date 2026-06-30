# Employer Shift Management

## Goal
Enable an employer to create shifts, manage open roles, review applicants, confirm workers, and monitor staffing performance.

## Actors
- Employer

## Preconditions
- The employer has entered the employer side of the app
- Employer routes are available

## Steps

1. User opens the employer dashboard
2. System displays key marketplace and staffing metrics for the employer
3. User navigates to create a new shift
4. System shows the shift creation form
5. User enters shift information and submits the shift setup flow
6. System returns the user to shift management context
7. User opens the manage shifts screen
8. System lists current and planned shifts
9. User opens applicants for a specific shift
10. System shows applicant details and review actions
11. User confirms a worker for the shift
12. System routes the user to the confirmed shift view
13. User checks analytics or company profile as needed

## Postconditions
- The employer can navigate the full staffing workflow
- Shift creation, review, confirmation, analytics, and profile screens remain connected

## Edge Cases
- User enters a specific applicants or confirmed route directly from a link
- User switches between analytics and shift management before completing a staffing decision

## Notes
- The flow is preserved as a realistic prototype and not yet connected to backend entities