# Employer Profile Management

This flow covers how an employer fills out and updates the company area of the account.

## Entry points

- Company profile `/employer/profile`
- Company settings `/employer/profile/settings`
- New location `/employer/profile/locations/new`
- Edit location `/employer/profile/locations/:locationId/edit`

## Main actions

1. Employer opens the company profile screen.
2. The app loads backend company data, branding, statistics, and saved points.
3. The employer edits company information through the company information sheet.
4. The employer changes the logo and header from company settings.
5. The employer creates a new point or edits an existing point with an address and map coordinates.

## Rules

- Company name, INN, description, logo, and header are editable.
- Published shifts count is read-only system statistics.
- Joined date on the platform is read-only system statistics.
- A point can be saved only after choosing an address suggestion so coordinates are known.