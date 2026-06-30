# Worker Bottom Navigation

## Goal

Let workers switch quickly between the most frequent mobile tasks in the marketplace.

## Category

- Navigation

## Visual Priority

- Primary

## Props

| Name | Type | Description |
|------|------|-------------|
| none | — | Uses current route and navigation internally |

## Elements

- home tab
- map tab
- my shifts tab
- notifications tab
- profile tab
- active-state icon styling
- unread badge for notifications

## States

### Default

All worker destinations are visible in the bottom bar.

### Active

The current route is highlighted with the primary brand color.

## Usage Rules

### Use When

- the user is inside the worker flow
- quick thumb-reachable movement between core worker screens is needed

### Do Not Use When

- the user is inside employer or admin areas

## Accessibility

- Use icon plus label for each destination
- Keep touch targets large enough for mobile use

## Examples

- worker home
- worker map
- worker notifications