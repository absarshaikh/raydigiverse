# Ray's Digiverse

Corporate website for Ray's Digiverse, a founder-led technology and software development company.

**Tagline:** Turning Ideas Into Digital Reality.

## Stack

- Angular 21 with standalone components, Signals, lazy routes and SSR/prerendering
- SCSS design system: white, charcoal and electric blue
- Reactive enquiry form with acknowledgement

## Requirements

Angular 21 requires Node `^20.19.0 || ^22.12.0 || >=24.0.0`.

This PC currently has Node **v20.15.1** in `C:\Program Files\nodejs` and a global Angular CLI **17.3.8**. Both are wrong for this Angular 21 project.

Do **not** run bare `ng serve`. That uses the global CLI and can fail with:

```text
require() of ES Module ...\node_modules\vite\dist\node\index.js from ...\@angular\build\src\builders\dev-server\vite\index.js not supported
```

Use the npm scripts below. They run `scripts/run-ng.mjs`, which selects a local Node `>=20.19` / `>=22.12` / `>=24` and the project's own Angular CLI.

`.nvmrc` and `.node-version` pin **22.12.0**. `.npmrc` sets `legacy-peer-deps=true`.

## Run locally

Use PowerShell.

1. Go to the project:

```powershell
cd D:\Projects\rays-digiverse
```

2. Install dependencies:

```powershell
npm install
```

If install fails, use:

```powershell
npm install --legacy-peer-deps
```

3. Start the site with the project script, not bare `ng serve`:

```powershell
npm start
```

To serve on port 4500:

```powershell
npm run serve:4500
```

or:

```powershell
npm start -- --port 4500
```

4. Open `http://localhost:4200` or `http://localhost:4500`.

If you prefer `npx`, first activate a supported Node, then run `npx ng serve --port 4500`. Never use the global `ng` command for this project.

Optional: install Node 22 LTS so `node -v` is no longer `v20.15.1`:

```powershell
winget install OpenJS.NodeJS.LTS
```

Then close PowerShell, open a new window, and confirm `node -v`.

## Build

```powershell
npm run build
npm run serve:ssr:rays-digiverse
```

## Hosts

SSR only renders for allowed hosts. Localhost and `raysdigiverse.com` are listed in `angular.json`. Add any other production host there or set `NG_ALLOWED_HOSTS`.

## Google Analytics

The GA4 measurement ID is `googleAnalyticsId` in `src/app/core/data/site-config.ts`.

Prerender and the Vercel static build do not execute Google Analytics. After hydration, `AnalyticsService` injects the official gtag snippet only when that ID is set. The first `gtag('config', id)` records the landing page. Later Angular `NavigationEnd` events call `gtag('config', id, { page_path })` so client-side route changes are counted.

This project does not set a Content Security Policy. If one is added later, allow `https://www.googletagmanager.com` and `https://www.google-analytics.com`.

## Enquiry email

The contact chat and the fallback form both `POST` JSON to `/api/enquiry`. The Angular client is in `src/app/core/services/enquiry.service.ts`. Local SSR handles that path in `src/server.ts` and can also store a copy in `data/enquiries.jsonl`.

On Vercel, `api/enquiry.mjs` handles the same POST. It emails the enquiry with Resend when `RESEND_API_KEY` is set. The recipient defaults to `absaramity@gmail.com` when `CONTACT_TO_EMAIL` is unset.

In the Vercel project, open Settings → Environment Variables and set:

1. `RESEND_API_KEY` — the API key from [resend.com](https://resend.com). Do not commit this key.
2. `CONTACT_TO_EMAIL` — `absaramity@gmail.com`. This is optional because the function already defaults to that address.
3. `CONTACT_FROM_EMAIL` — optional. Until a domain is verified in Resend, the function uses `Ray's Digiverse <onboarding@resend.dev>`. Production sending to other inboxes needs a sender on a domain Resend has verified.

Apply the variables to Production, then redeploy. A new deployment is required after the variables are saved and after this API is pushed.

Copy `.env.example` for local values. Never commit a real API key.

Update public contact details in `src/app/core/data/site-config.ts`, including email, LinkedIn and the canonical domain.

## Pages

- Home
- About Us
- Services and six service landing pages
- Industries
- Our Work
- Technologies
- Contact

## Deploy on Vercel

Vercel must not run the global `ng` binary. `vercel.json` sets the project commands. If the dashboard still overrides them, match this checklist:

1. Framework Preset: Other
2. Root Directory: `./` (repository root, where `package.json` and `vercel.json` live)
3. Node.js Version: `22.x` — must be **22.12.0 or newer**. Angular 21 will not build on Node 20.15 or Node 22.0–22.11.
4. Install Command: `npm ci --legacy-peer-deps`
5. Build Command: `npm run build`
6. Output Directory: `dist/rays-digiverse/browser`
7. Do not set Build Command to `ng build`. Vercel does not install a global Angular CLI, and that fails with `ng: command not found`.

`npm run build` calls the local CLI at `node_modules/@angular/cli/bin/ng.js` and raises the Node memory limit for prerender. It does not depend on `scripts/run-ng.mjs`, which is only for local Windows Node discovery.

Local production check:

```powershell
npm ci --legacy-peer-deps
npm run build
```

The static Vercel output is the browser folder. Prerendered routes are served as files. The Angular preset would otherwise rewrite missing paths to `index.html`, so `vercel.json` returns `404.html` with status 404 after the filesystem check. `api/enquiry.mjs` stays available at `/api/enquiry`. `www.raysdigiverse.com` redirects to `https://raysdigiverse.com`.

If a deploy still fails, copy the full Vercel build log. The useful lines are the Node version, the install command, and the first error after `npm run build`.
