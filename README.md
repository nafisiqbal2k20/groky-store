# GROKY — Digital Project Showcase & Catalog

**Think. Create. Execute. Grow.**

A monochrome glassmorphism digital agency portfolio, dynamic project catalog, WhatsApp lead-generation platform, and protected Firestore Admin Console.

## Firebase Setup Instructions

1. **Firebase Project & Firestore**: The app connects to your provisioned Firebase configuration in `firebase-applet-config.json` (including `firestoreDatabaseId`).
2. **Enable Email/Password Authentication** (for `/admin/login` email sign-in):
   - Open the [Firebase Console](https://console.firebase.google.com/) and select your project.
   - Go to **Authentication → Sign-in method** and enable **Email/Password** (alongside Google).
   - Under **Authentication → Users**, create your admin user account(s). Ensure the user's email is verified (`email_verified: true`), or sign in with Google using the authorized owner email.
   - To grant admin access to additional UIDs, add a document at `admins/{uid}` in Firestore with `{ email, role: "admin", createdAt: <timestamp> }`.
3. **Deploy Firestore Rules & Indexes**:
   - Rules are stored in `firestore.rules` and deployed via Firebase CLI or AI Studio:
     ```bash
     firebase deploy --only firestore:rules,firestore:indexes
     ```
4. **Configure Studio Settings**:
   - Sign in at `/admin/login`.
   - Open `/admin/settings` to set your **WhatsApp Number** (with country code, e.g., `15551234567`), **Homepage Featured Limit**, **Contact Email**, and **Social Links**.
   - Optionally click **Initialize Starter Catalog** on `/admin/dashboard` to populate initial categories and showcase projects.

## Local Development & Deployment

```bash
npm install
npm run dev      # Starts Vite dev server on port 3000
npm run lint     # TypeScript type check
npm run build    # Production bundle in dist/
```

For SPA hosting (e.g., Vercel or Firebase Hosting), configure a rewrite from `/*` to `/index.html` so deep links such as `/projects/:slug` and `/admin/dashboard` resolve cleanly.
