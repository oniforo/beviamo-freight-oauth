# Melhor Envio – OAuth Token Manager

A small Next.js app that keeps a Melhor Envio (sandbox) OAuth access token alive for Beviamo's integration: it runs the initial authorization handshake, persists the resulting token pair in Vercel KV, and refreshes it automatically on a daily cron. It also posts a Telegram notification whenever a new token is issued or the exchange fails.

## How it works

1. Visit `/oauth/test` — it redirects to Melhor Envio's sandbox OAuth authorize page with the app's `client_id` and requested scopes.
2. After the user approves access, Melhor Envio redirects back to `/authorized?code=...`.
3. `/authorized` calls `GET /api/token/generate?code=...`, which exchanges the code for an access/refresh token pair, stores it in Vercel KV, and sends a Telegram alert.
4. A Vercel Cron job (`vercel.json`) hits `GET /api/token/refresh` daily at 03:30 UTC, which reads the stored refresh token from KV, requests a new token pair, and overwrites KV with the result — again notifying Telegram on success or failure.

Vercel KV keys used: `latestResponseContent`, `latestResponseDatetime`, `latestResponseStatusCode` on success, and `latestErrorContent`, `latestErrorDatetime`, `latestErrorStatusCode` on failure.

## Setup

Install dependencies:

```bash
pnpm install
```

Create `.env.local` (already gitignored) with:

```
MELHOR_ENVIO_CLIENT_SECRET=...
TELEGRAM_BOT_TOKEN=...
KV_URL=...
KV_REST_API_URL=...
KV_REST_API_TOKEN=...
KV_REST_API_READ_ONLY_TOKEN=...
CRON_SECRET=...
```

The `KV_*` and `CRON_SECRET` values are provisioned automatically by `vercel env pull` once a Vercel KV store is linked to the project.

## Running locally

```bash
pnpm dev
```

Open [http://localhost:3000/oauth/test](http://localhost:3000/oauth/test) to start the authorization flow.

## Deployment

Deployed on Vercel. `vercel.json` registers the daily cron that keeps the token refreshed; Vercel KV backs token storage.

## Project structure

```
src/app/
  oauth/test/page.js       # kicks off the OAuth authorize redirect
  authorized/page.js       # OAuth callback, exchanges the code for a token
  api/token/generate/      # POST-equivalent exchange: authorization_code -> token
  api/token/refresh/       # scheduled exchange: refresh_token -> new token
```
