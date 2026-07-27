# ASPEN by Charter — Marketing Site

A three-page marketing website for ASPEN's equipment dealership management software, hosted on Firebase Hosting with a Firestore-backed demo request form and a Google-auth admin dashboard.

**Live site:** https://landing-page-c7f34.web.app

## Pages

| File | URL | Purpose |
|------|-----|---------|
| `public/index.html` | `/` | Home — service department software landing page |
| `public/services.html` | `/services` | Overview of the ASPEN product suite |
| `public/about.html` | `/about` | Company story, team, and testimonials |
| `public/admin.html` | `/admin` | Private dashboard to view demo requests (Google sign-in) |

## Shared assets

- `public/styles.css` — shared design system (brand colors defined as CSS variables at the top)
- `public/firebase-config.js` — Firebase web config, imported by both the form and admin scripts
- `public/form.js` — demo form validation + Firestore submission
- `public/admin.js` — Google auth + leads table
- `firestore.rules` — public can create demo requests; only allowlisted admins can read

## Admin access

Admin emails are allowlisted in **two** places, which must stay in sync:
1. `ADMIN_EMAILS` in `public/admin.js`
2. the `isAdmin()` function in `firestore.rules`

## Deploy

```bash
npx firebase-tools deploy --only hosting,firestore:rules
```

## Firebase setup notes

- Firestore Database must be enabled (Standard edition).
- Authentication → Google sign-in must be enabled.
- The Firebase web config keys are safe to commit; data is protected by `firestore.rules`.
