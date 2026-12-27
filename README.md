# Sandex

Public website and approval-based Firebase workspace for Sandex. The public site is a 3D oil sands teaching map at `/`, with a CHOPS lesson at `/learn/chops`. The private workspace follows the same portal and mini-app pattern used by iRobotX and Uniquem. Learn pages keep a discreet Portal link that opens `/signin`, or `/portal` when already signed in. Unknown public routes redirect to `/`.

Firebase project: `sandex-ca` under `rambodc@irobotx.io` (project number `369808615121`). Hosting site: `sandex-ca` (`https://sandex-ca.web.app`). The `sandex.ca` custom domain is not connected in this repository.

## Local development

Use Node.js 22.

```sh
cp .env.example .env.local
npm ci
npm ci --prefix functions
npm run dev
```

The web SDK uses the `sandex-ca` defaults in `src/firebase.ts`. `VITE_FIREBASE_*` values in `.env.local` override those defaults.

Narration, deep-dive, and ambient tracks live in `public/audio/` and are listed in `public/audio/manifest.json`. The player loads the current voice track and the page ambient file on demand after the visitor presses play.

```sh
npm run lint
npm run typecheck
npm test
npm test --prefix functions
npm run test:rules
npm run build
```

Set `VITE_EMULATORS=true` in `.env.local` to use the Auth, Firestore, and Functions emulators.

## Firebase setup

1. The Sandex Firebase project is `sandex-ca`. The Blaze plan is required before Cloud Functions can be deployed.
2. Enable Email/Password sign-in in Firebase Authentication. Until that is on, Auth returns `CONFIGURATION_NOT_FOUND`.
3. Deploy rules, then functions, then hosting.

Until Functions are deployed, request access, pending approval, and Profile still work through Firestore rules. Inviting a brand-new Auth user needs Functions.

## First administrator

`rambodc@irobotx.io` is the initial administrator.

After you are logged in with gcloud:

```sh
node scripts/bootstrap-admin.mjs --send-setup
```

The script uses project `sandex-ca` unless `FIREBASE_PROJECT_ID` is set. It creates the Auth user if needed and writes an active `admin` profile. `--send-setup` prints a password setup link.

If Functions are already deployed, the same account can also request access or sign in; `bootstrapAdmin` promotes `BOOTSTRAP_ADMIN_EMAILS` when no active administrator exists yet. The default bootstrap email is `rambodc@irobotx.io`.

## Accounts

- `/request-access` creates a Firebase Auth user and a `users/{uid}` document with `role: "staff"`, `status: "pending"`, and `allowedApps: ["profile"]`.
- Pending and disabled accounts stay on `/pending`.
- Active users land on `/portal`.
- Profile is available to every active user. Each person can upload, replace, or remove a photo stored at `users/{uid}/avatar` in Firebase Storage, with the download URL saved as `photoURL` on `users/{uid}`.
- Users is available only to active administrators.

Administrators can approve or reject requests, invite people, and edit role, status, and assigned mini-apps. An administrator cannot demote or disable their own account.

## Add a mini-app

1. Add one entry to `MINI_APPS` in `src/portal/miniApps.ts` (`id`, label, path, icon, and `access`: `everyone`, `admin`, or `assigned`).
2. Render it from `src/portal/Portal.tsx` when `app.id` matches.
3. If staff can be given the app, it will appear in the Users checkboxes through `ASSIGNABLE_APP_IDS`. Add any new Firestore collections with deny-by-default rules.

## Deployment

Pull requests and branch pushes run lint, typecheck, unit tests, and a production build.

Production deploys from the `production` branch, matching iRobotX. `.github/workflows/production.yml` deploys only the components that changed: Hosting, Functions, or Rules. Rules deploys include Firestore rules, Firestore indexes, and Storage rules. GitHub authenticates with Workload Identity Federation. Deploys target project `sandex-ca`.

`Prod` environment secrets:

- `GCP_WIF_PROVIDER`
- `GCP_SERVICE_ACCOUNT_EMAIL`

Optional Hosting build overrides, if you need them:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

The Workload Identity provider should allow only this repository and the `production` branch. No custom domain is configured in this repository.
