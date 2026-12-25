# Fitwise

Fitwise pairs a Clothsy AI virtual try-on with an explainable size suggestion. The Studio accepts a shopper photo; the store widget can use a synthetic demo image. Forty garments (20 women’s and 20 men’s) and their size charts are illustrative demo data.

## Run locally

Requires Node.js 24 and npm.

```sh
npm ci
npm run setup:key
# Paste the key in the local form shown by the command.
npm run dev
```

Open `http://localhost:3000` for the Studio or `http://localhost:3000/widget` for the store widget. The app's photo handling notice is at `http://localhost:3000/privacy`. Keep `.env.local` private. The API key is used only in server routes.

The saved examples are selectable by garment (e.g. `/demo?garment=knit-dress`). The default example at `http://localhost:3000/demo` shows a successful synthetic-model try-on without calling the API. Its sample chest, waist and usual size are adjustable; the saved image stays fixed. When no `CLOTHSY_API_KEY` is configured, the home and widget pages explain the preview mode instead of offering a broken live request. On this Mac, if Node reports `UNABLE_TO_GET_ISSUER_CERT_LOCALLY`, run the local server with `env -u NODE_TLS_REJECT_UNAUTHORIZED NODE_EXTRA_CA_CERTS=/etc/ssl/cert.pem npm run dev` so TLS remains verified.

```sh
npm run lint
npm test
npm run build
```

## Clothsy integration

The browser requires consent before upload, re-encodes JPEG or PNG photos to a JPEG no larger than 1600 px (removing camera metadata), and sends at most 4 MB to `/images`. The upload route also requires consent. The server starts a try-on with an idempotency key and polls `/tryons/{id}`. The widget first calls `/tryons/sync` and polls if it returns `pending`. A success costs one Clothsy credit according to the API documentation.

The women’s collection uses `public/demo/model-v2.png`. The men’s collection uses `public/demo/model-male.jpg`. The women’s model produced a successful try-on with the linen shirt on 12 December 2026 in 21.5 seconds; the result is saved as `public/demo/tryon-v2-linen.jpg`. The earlier model image returned `IMAGE_REJECTED` with two garments and remains in the repo for comparison.

`CLOTHSY_API_BASE` and `CLOTHSY_TRYON_BASE` both default to `https://api.clothsyai.fabricvton.com/api/v1`, matching the current quickstart and endpoint documentation. The separate variables allow an endpoint override if Clothsy changes hosts.

In-memory caches deduplicate requests within one server instance and keep the same idempotency key after a transport error. A new server process or another serverless instance does not share this cache. A failed try-on clears its pair cache so the next attempt gets a fresh key. Uploaded image IDs and result URLs expire upstream after about 24 hours; Clothsy AI's [API image guide](https://clothsyai.fabricvton.com/docs/api/images) says uploaded shopper photos are deleted within 35 days. Its separate widget privacy notice describes a different flow and is not linked from this API app.

## Size suggestion limits

The recommendation chooses the first size that meets the minimum room for every checked measurement. The forms offer chest and waist for all pieces, shoulder width for jackets and overshirts, and hips for dresses. Extra measurements are optional and are only checked when entered. A measured chest value is preferable. If it is omitted, the app uses an unvalidated height-and-weight heuristic. The fit mismatch score is a heuristic on a 0–100 scale, **not** a measured probability of return. The size charts and prices are illustrative, and the preview is AI generated.

## Deployment

For a credit-free public preview, deploy without `CLOTHSY_API_KEY`. The home and widget pages then link to the saved, interactive `/demo` example instead of offering a live request. For live try-on, set `CLOTHSY_API_KEY` as a server environment variable. Confirm credit balance and one real end-to-end try-on before inviting users. Public try-on routes should have shared rate limiting and credit protection before an unrestricted launch; the current in-memory cache alone is not a spending control.

See [the Devpost copy](submission/devpost-entry.md) and [video plan](submission/video-plan.md) for the hackathon handoff. Both describe only implemented behavior; public links and media still need to be filled in.

MIT licensed. See [LICENSE](LICENSE).

### Live judging

The public catalog and saved comparisons require no credentials. The restricted production page at `/judge` only accepts catalog pieces and their bundled synthetic adult models. Its server route uses separate server-only secrets `FITWISE_JUDGE_CODE` (random, at least 20 characters) and `FITWISE_JUDGE_API_KEY`, and a private Vercel Blob store. Keep `CLOTHSY_API_KEY` unset on the public deployment so the ordinary live routes stay disabled.

The event has 13 create-only reservation markers including one operator test. The remaining 12 attempts are shared until January 29, 2027 at 23:45 UTC (the revised HackTheFashion judging deadline). Failed or timed-out submissions keep their reservation. Polling requires a job-specific ticket and never consumes another slot. Storage holds only reservation markers. Never delete these markers during judging or publish the access code.
