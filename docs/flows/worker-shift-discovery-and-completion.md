# Worker Shift Discovery and Completion

## Goal
Help a worker find a suitable nearby shift, confirm participation, complete the work, and track profile progress.

## Actors
- Worker

## Preconditions
- The worker has entered the worker side of the app
- Worker routes are available

## Steps

1. User opens the worker home screen
2. System shows recommended and nearby shift information
3. User navigates between home, map, catalog, notifications, my shifts, and profile using the bottom navigation
4. User opens a shift detail screen from the home screen, map, or catalog
5. System displays shift information, pay, timing, and action controls
6. User confirms interest in the shift
7. System routes the user to the shift confirmation screen
8. User completes the confirmation process
9. System updates the worker’s active shift context in the prototype flow
10. User later opens the completion screen for the shift
11. System presents completion details and progress-related feedback
12. User reviews profile, gamification, notifications, and shift history as needed

## Postconditions
- The worker can move through the full visual flow from discovery to completion
- The worker can access supporting screens for profile and engagement

## Edge Cases
- User opens a shift from different entry points and expects the same detail route
- User returns to my shifts or profile without finishing the completion flow

## Notes
- Current data is mock-driven and prepared for future API replacement