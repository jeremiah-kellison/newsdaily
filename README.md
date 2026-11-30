# Newdaily

A calm, local-first morning news briefing built with React, TypeScript, Vite, and Express.

## Run locally

Requires Node.js 20.19 or newer.

```powershell
npm.cmd install
npm.cmd run dev
```

Open the address printed by Vite (normally `http://127.0.0.1:5173`). Local development reads live public RSS feeds through the Express server and includes NPR.

## GitHub Pages

The public Pages site uses a static news snapshot because GitHub Pages cannot run the Express server. A GitHub Actions workflow builds and publishes the site when changes reach `main`, once each morning, or when manually started from the Actions tab. Scheduled runs are approximate and may be delayed by GitHub.

To enable hosting:

1. Push this repository to GitHub.
2. In **Settings → Pages**, set the source to **GitHub Actions**.
3. Run **Deploy Newdaily to GitHub Pages** from the Actions tab, or wait for the next push/scheduled run.

The site URL is `https://jeremiah-kellison.github.io/newsdaily/`. The public snapshot omits NPR because its RSS feed is marked “For Personal Use Only.” The hosted site is public and has no sign-in; anyone can read it.

The daily schedule runs at 15:15 UTC (about 7:15 a.m. Pacific Standard Time / 8:15 a.m. Pacific Daylight Time). Manual workflow runs are available if feeds need a refresh sooner.

## Sources and previews

The site includes Home, U.S., World, and California sections, with up to 10 recent stories per section. The public snapshot uses feeds from The New York Times, The Guardian, and the Los Angeles Times; local development also includes NPR.

Brief previews come from each publisher’s RSS feed and link to the original reporting. Newdaily does not generate summaries or reproduce full articles. Public feed availability and reuse terms can change; confirm source terms before expanding distribution.

The first version has no accounts, saved settings, or scheduled email delivery.

## Build and run the production app locally

```powershell
npm.cmd run build
npm.cmd start
```

The build fetches a current static news snapshot; the production server serves it at `http://127.0.0.1:3001`.
