
# CodeNest Academy

A complete educational website for coding classes, programming, hacking, membership access, downloadable projects, and admin approval.

## What is included
- Professional landing page with SEO meta tags
- Responsive mobile-first user experience
- Firebase Firestore backend support
- Admin dashboard with payment approval and user management
- M-Pesa approval workflow for membership unlocks
- Progress tracking and lock system for premium content
- Downloadable project bundles via server-generated ZIPs
- Cloudflare Pages compatible structure
- Share button integration on the About page

## Setup
1. Add your Firebase service account JSON as `firebase-key.json` in the project root or set `FIREBASE_SERVICE_ACCOUNT` environment variable.
2. Add your Firebase web config in `public/firebase-config.js`.
3. Run `npm install`.
4. Run `npm start`.
5. Open `http://localhost:3000`.

## Pages
- `/` — landing page
- `/about.html` — about page with share button
- `/projects.html` — downloadable project packages
- `/register.html` — register for access
- `/login.html` — login for students
- `/dashboard.html` — student dashboard with progress and payment
- `/admin.html` — admin panel for approvals

## Notes
- Use your Firebase Firestore project for full backend functionality.
- The current admin account is configured as `talonsemor@gmail.com` with password `40584043`.
- For Cloudflare Pages, the `public` folder is the web root and `_headers` / `_redirects` are included.
