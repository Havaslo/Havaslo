# User Interface

## Components

- [Root App Shell](components/root-app-shell.md) — mobile device frame wrapper used for the main user app
- [Worker Bottom Navigation](components/worker-bottom-navigation.md) — persistent worker navigation between core worker sections
- [Employer Bottom Navigation](components/employer-bottom-navigation.md) — persistent employer navigation between core employer sections
- [Admin Dashboard Shell](components/admin-dashboard-shell.md) — adaptive admin navigation and workspace layout for platform operations

## Pages

### Onboarding

- [Onboarding](pages/onboarding.md) — first screen `/`
- [Role Selection](pages/role-selection.md) — role picker `/role-selection`
- [Auth](pages/auth.md) — auth entry `/auth`

### Worker

- [Worker Home](pages/worker-home.md) — worker dashboard `/worker/home`
- [Worker Map](pages/worker-map.md) — nearby shift map `/worker/map`
- [Shift Catalog](pages/shift-catalog.md) — shift list `/worker/catalog`
- [Shift Detail](pages/shift-detail.md) — shift detail `/worker/shift/:id`
- [My Shifts](pages/my-shifts.md) — active and past work `/worker/my-shifts`
- [Worker Profile](pages/worker-profile.md) — worker profile `/worker/profile`
- [Gamification](pages/gamification.md) — rewards and progress `/worker/gamification`
- [Notifications](pages/notifications.md) — worker notifications `/worker/notifications`
- [Shift Confirmation](pages/shift-confirmation.md) — worker confirmation `/worker/shift/:id/confirmation`
- [Shift Completion](pages/shift-completion.md) — worker completion `/worker/shift/:id/completion`

### Employer

- [Employer Dashboard](pages/employer-dashboard.md) — employer overview `/employer/dashboard`
- [Create Shift](pages/create-shift.md) — new shift flow `/employer/create-shift`
- [Manage Shifts](pages/manage-shifts.md) — shift list and management `/employer/manage-shifts`
- [Applicants](pages/applicants.md) — applicant review `/employer/shift/:id/applicants`
- [Confirmed Shift](pages/confirmed-shift.md) — confirmed staffing `/employer/shift/:id/confirmed`
- [Employer Analytics](pages/employer-analytics.md) — analytics `/employer/analytics`
- [Company Profile](pages/company-profile.md) — employer profile `/employer/profile`
- [Company Settings](pages/company-settings.md) — employer branding and company settings `/employer/profile/settings`
- [Location Form](pages/location-form.md) — create and edit employer points `/employer/profile/locations/:locationId`

### Admin

- [Admin Dashboard](pages/admin-dashboard.md) — marketplace operations dashboard `/admin`
- [Library](pages/library.md) — admin-managed reference values for professions and complaint types `/admin` inside the library section