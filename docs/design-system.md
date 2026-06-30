# Design System

## Product Classification

### Product Category

Mobile-first labor marketplace

### Target Audience

Local temporary workers, shift-based employers, and internal marketplace operators

### Usage Frequency

* Daily

### Session Duration

* Short (1–5 min)

### Device Priority

* Mobile First

### Data Density

* Medium

---

## Product Personality

### Keywords

* Fast
* Practical
* Local

### User Feeling

Users should feel:

* confident that they can act quickly
* informed about the next step
* motivated to keep using the marketplace

### Avoid

* corporate heaviness that slows decision-making
* generic marketing-site aesthetics
* cluttered enterprise complexity inside the mobile user flows

---

## Design Principles

* Optimize for quick shift decisions on a phone
* Keep worker and employer mental models clearly separated
* Make primary actions obvious and thumb-reachable

---

## User Behavior Model

### Most Frequent Tasks

1. Worker checks new nearby shifts
2. Worker reviews active work or notifications
3. Employer checks shift staffing status

### Secondary Tasks

1. Employer creates a new shift
2. Worker reviews profile progress and rewards

### Rare Tasks

1. Admin reviews marketplace operations
2. Employer checks analytics in depth

### Design Implications

The main user app should behave like a native mobile product with persistent bottom navigation, compact cards, and a narrow phone-sized composition even on large screens. Worker discovery and employer staffing actions must stay visible without deep navigation complexity, while the admin area can expand into a more dashboard-like workspace because it serves an internal operational role.

---

## Interface Strategy

### Primary Interface Pattern

* Bottom Navigation

### Primary Content Types

* Cards
* Forms

### Secondary Content Types

* Lists
* Charts

### Navigation Strategy

The onboarding flow funnels users into a role-specific route tree. Worker and employer experiences use persistent bottom navigation for high-frequency movement, while admin uses a dedicated dashboard shell with sidebar or drawer navigation and its own route entry point at `/admin`.

---

## Layout Philosophy

### Content Width

* Mixed

### Density

* Comfortable

### Page Structure

Default page structure:

1. Page title or contextual top section
2. Immediate task or status content
3. Primary action
4. Supporting content
5. Persistent bottom navigation where applicable

### Layout Rules

* Keep main worker and employer screens visually constrained to a phone-width shell
* Use rounded cards, strong spacing, and clear section grouping for fast scanning
* Reserve full-width desktop treatment for the admin area only

---

## Information Hierarchy

### Primary Actions

Rules:

* Each page should make the next meaningful action visually obvious
* Action buttons for accepting, confirming, creating, or reviewing shifts should stand out through the orange primary color

### Secondary Actions

Rules:

* Secondary actions should support exploration without competing with the main task

### Content Prioritization

Rules:

* Show shift value, timing, and status before long descriptive details
* Show staffing status and applicant actions before deep analytics in employer screens

### Content Grouping

Rules:

* Group related shift metadata into compact card sections
* Keep profile, progress, and notification content in visually distinct blocks

---

## Page Patterns

### Dashboard Pages

Structure:

1. status header
2. metric or featured content
3. supporting cards

### List Pages

Structure:

1. page context
2. browsable list or card stack
3. navigation or next-step action

### Detail Pages

Structure:

1. item summary
2. important details
3. primary decision action

### Form Pages

Structure:

1. form header
2. grouped input sections
3. submit action

### Settings Pages

Structure:

1. identity summary
2. profile or account blocks

---

## Component Strategy

### Tier 1 Components

Components most important for the product.

* shift cards
* bottom navigation bars

### Tier 2 Components

Frequently used supporting components.

* metric cards
* profile summary panels

### Tier 3 Components

Rarely used components.

* admin moderation panels
* secondary charts

### Component Rules

* Prefer reusable cards with consistent corner radius and spacing
* Keep icon usage simple and semantically tied to the task
* Avoid turning core mobile screens into dense desktop dashboards

---

## Interaction Design

### Loading States

Rules:

* Future API-backed states should preserve layout stability instead of shifting content abruptly
* Loading indicators should appear inside the same mobile card structure as final content

### Empty States

Rules:

* Empty worker or employer screens should explain what action creates content
* Empty states should remain task-oriented, not promotional

### Error States

Rules:

* Error messages should appear inline near the blocked task
* Recovery actions should be explicit and short

### Success States

Rules:

* Successful confirmations and completions should reinforce progress and momentum

### Destructive Actions

Rules:

* Destructive actions should use strong contrast and explicit labeling
* Admin moderation actions should avoid accidental taps on mobile

---

## Responsive Design

### Breakpoints

* mobile: 393px base viewport target
* tablet: 768px
* desktop: 1024px

### Mobile Rules

* Preserve the handoff prototype’s phone-first spacing and interaction sizes
* Keep bottom navigation persistent in worker and employer flows

### Desktop Rules

* Center the main user app inside a mobile frame rather than stretching it wide
* Allow the admin dashboard to expand into a desktop workspace with sidebar navigation

---

## Accessibility

* WCAG AA
* Keyboard navigation
* Visible focus states

Additional requirements:

* Ensure mobile tap targets remain comfortably sized
* Preserve text readability on colored cards and dashboard gradients

---

## Visual Language

### Typography

#### Font Family

Primary:

* Inter

Secondary:

* system sans-serif fallback

#### Font Scale

* xs
* sm
* md
* lg
* xl

### Colors

#### Primary

`#FF6B00`

#### Secondary

`#0F172A`

#### Accent

`#FFF7ED`

#### Success

`#22C55E`

#### Warning

`#F59E0B`

#### Error

`#EF4444`

#### Background

`#F8FAFC`

#### Surface

`#FFFFFF`

#### Border

`#E2E8F0`

### Radius

* sm
* md
* lg

### Shadows

* sm
* md
* lg

### Spacing Scale

* xs
* sm
* md
* lg
* xl

---

## Design Inspirations

### Reference Products

* Avito job-style mobile browsing patterns
* Uber-style task immediacy and action clarity
* modern staffing marketplace mobile apps

### Desired Characteristics

* quick to scan
* trustworthy
* energetic without feeling noisy