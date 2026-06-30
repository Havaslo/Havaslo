# Root App Shell

## Goal

Provide a centered mobile-device frame that keeps the main user experience app-like on larger screens while preserving a phone-first layout.

## Category

- Layout

## Visual Priority

- Primary

## Props

| Name | Type | Description |
|------|------|-------------|
| children | React node | Active route content rendered inside the mobile shell |

## Elements

- full-screen background area
- centered mobile viewport container
- route outlet area

## States

### Default

The main app is displayed inside a fixed-width mobile frame with white surface and shadow.

## Usage Rules

### Use When

- showing onboarding, worker, or employer screens
- preserving the handoff prototype’s phone-sized composition on desktop viewports

### Do Not Use When

- rendering the admin dashboard

## Accessibility

- Maintain readable contrast between outer background and inner app shell
- Avoid clipping content needed for keyboard or assistive navigation

## Examples

- onboarding screens
- worker flow screens
- employer flow screens