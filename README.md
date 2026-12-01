# Newsdaily

A calm, local-first morning news briefing built with React, TypeScript, Vite, and Express.

## Run locally

Requires Node.js 20.19 or newer.

```powershell
npm.cmd install
npm.cmd run dev
```

Open the address printed by Vite (normally `http://127.0.0.1:5173`). Local development reads live public RSS feeds through the Express server and includes NPR.

## GitHub Pages

GitHub Pages hosts the public site, while a Cloudflare Worker provides live feed requests. A GitHub Actions workflow still publishes a daily snapshot as a fallback and when the Worker is not configured.

To enable hosting:

1. Push this repository to GitHub.
2. In **Settings → Pages**, set the source to **GitHub Actions**.
3. Run **Deploy Newsdaily to GitHub Pages** from the Actions tab, or wait for the next push/scheduled run.

The site URL is `https://jeremiah-kellison.github.io/newsdaily/`. The hosted site is public and has no sign-in; anyone can read it.

The daily schedule runs at 15:15 UTC (about 7:15 a.m. Pacific Standard Time / 8:15 a.m. Pacific Daylight Time). Scheduled runs are approximate and may be delayed by GitHub. The public snapshot omits NPR because its RSS feed is marked “For Personal Use Only.”

### Enable live refresh

The Refresh button queries the Worker and updates only the current visitor’s page; it does not republish the shared snapshot. The Worker bypasses its short cache for manual refreshes. If live requests fail, the page falls back to the latest daily snapshot.

1. Install dependencies with `npm.cmd install`.
2. Log in to Cloudflare with `npx.cmd wrangler login`.
3. Deploy the Worker with `npm.cmd run deploy:worker`. Wrangler prints its public `workers.dev` URL.
4. In GitHub, open **Settings → Secrets and variables → Actions → Variables** and add a repository variable named `VITE_FEED_API_URL` with that Worker URL (for example, `https://newsdaily-feed.your-account.workers.dev`).
5. Run **Deploy Newsdaily to GitHub Pages** from the Actions tab to rebuild the frontend with the Worker URL.

Worker logs are enabled. After deploying, view them in the Cloudflare dashboard under **Workers & Pages → newsdaily-feed → Observability**. Invocation logs and messages written with `console.warn` or `console.error` are collected there.

The Worker only allows browser requests from `https://jeremiah-kellison.github.io`. If you later use a custom Pages domain, update `PAGES_ORIGIN` in [wrangler.toml](./wrangler.toml) and redeploy the Worker.

## Sources and previews

The site includes Home, U.S., World, and California sections, with up to 9 recent stories per section. Public snapshots and live Worker responses use feeds from The New York Times, The Guardian, and the Los Angeles Times; local development also includes NPR.

Brief previews come from each publisher’s RSS feed and link to the original reporting. Newsdaily does not generate summaries or reproduce full articles. Public feed availability and reuse terms can change; confirm source terms before expanding distribution.

The first version has no accounts, saved settings, or scheduled email delivery.

## Build and run the production app locally

```powershell
npm.cmd run build
npm.cmd start
```

The build fetches a current static news snapshot; the production server serves it at `http://127.0.0.1:3001`.
