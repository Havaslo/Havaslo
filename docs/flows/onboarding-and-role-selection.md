# Onboarding and Role Selection

## Goal
Guide a new user from the introductory screen into the correct marketplace role flow.

## Actors
- Worker
- Employer

## Preconditions
- The user has opened the application
- The prototype is running and routes are available

## Steps

1. User opens the application on the main route
2. System displays the onboarding experience
3. User continues to role selection
4. System presents worker and employer role choices
5. User selects a role
6. System routes the user to the authentication screen
7. User proceeds into the chosen role flow after auth entry

## Postconditions
- The user reaches the correct worker or employer area
- Role-specific navigation becomes available

## Edge Cases
- User changes their mind and returns to role selection before entering the main flow
- User leaves the flow before authentication is completed

## Notes
- The prototype currently emphasizes navigation continuity over persisted auth state