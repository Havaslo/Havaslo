# Admin Dashboard Shell

## Goal

Support marketplace operations work with an adaptive admin layout that behaves as a mobile drawer on small screens and a sidebar workspace on larger screens.

## Category

- Layout

## Visual Priority

- Primary

## Props

| Name | Type | Description |
|------|------|-------------|
| none | — | Internal state controls active dashboard section and mobile menu |

## Elements

- brand header
- section navigation
- mobile menu toggle
- main content workspace
- exit action back to the main app

## States

### Default

The dashboard opens on overview metrics.

### Active

Selected admin section is highlighted in the navigation.

## Usage Rules

### Use When

- rendering the dedicated admin dashboard at `/admin`
- a platform operator needs access to operational sections without leaving the page

### Do Not Use When

- rendering worker or employer mobile flows

## Accessibility

- Keep navigation reachable on mobile and desktop
- Preserve visible labels and clear section change feedback

## Examples

- admin overview
- admin complaints review
- admin companies section