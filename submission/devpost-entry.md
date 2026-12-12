# Fitwise — Devpost submission copy

Prepared 12 December 2026. This copy describes the implementation in this repository. Add the final public URLs and screenshots only after checking them. The actual Devpost form may use different field labels.

## Project name

Fitwise

## Tagline

See a garment on you, then understand which size its measurements suggest.

## Track

Try-On Commerce

## Built with

Next.js, React, TypeScript, Node.js, Clothsy AI

## About the project

### Inspiration

A try-on image can help a shopper imagine a garment, but the buying decision still depends on size. Fitwise connects the visual preview to a transparent size suggestion so the shopper can see both the look and the numbers behind the recommendation.

### What it does

In the Studio, an adult shopper agrees to the photo upload, chooses one of four demo garments, enters their usual size and body measurements, and requests a Clothsy AI try-on. The result appears beside a size suggestion based on the garment's illustrative size chart and how much room its cut needs. Fitwise explains the recommendation and flags when the chart has no suitable size. A product-page widget demonstrates the same idea with a synthetic adult demo model when no personal photo is supplied.

The public example page shows a saved Clothsy AI result without spending a credit. Visitors can change sample chest and waist measurements and usual size to see the size guidance react. The try-on image itself stays fixed on that page.

### How we built it

Fitwise uses Next.js, React and TypeScript. The browser prepares a JPEG photo and sends it only after consent. Server routes upload the image to Clothsy AI, start a try-on with an idempotency key, and poll for its result. The widget uses the synchronous try-on endpoint and continues polling when it returns a pending job. The Clothsy API key remains on the server. A cache in server memory avoids repeat calls on the same instance; it is not a distributed rate limit or spending control.

The size engine selects the smallest size with enough room at every checked measurement. It accepts chest and waist for all garments, shoulder width for outerwear, and hip circumference for the dress. When chest is blank, it uses a rough estimate from height and weight. Other measurements count when entered. Shoppers can update the size suggestion before using a Clothsy credit. Its fit mismatch score is a heuristic, not a measured probability of return. The four garments, charts and prices are illustrative demo data.

### How we used Clothsy AI

Clothsy AI produces the visual try-on, including the saved synthetic-model example. Fitwise uploads the person and garment images as image IDs, sends `consent: true`, starts a job through `POST /tryons`, and polls `GET /tryons/{id}`. The store widget calls `POST /tryons/sync` and polls if needed. The interface shows the result as AI generated and surfaces API failures. In one local synthetic-model test on 12 December 2026, a linen shirt try-on succeeded in 21.5 seconds and used one credit. This is one observation, not a latency benchmark.

### Challenges

The first synthetic model image was rejected by the API for two garments. We replaced it with a new synthetic adult image and verified a successful linen-shirt result. We also made the waiting and failure states visible so a slow or rejected generation does not look like a broken button. Because generated result URLs expire, we saved one successful example in the repository for judges to inspect without spending a credit.

### What we learned

The size suggestion is only as credible as the garment measurements and the shopper's body measurements. The demo exposes those inputs and its assumptions instead of presenting the heuristic score as a return prediction. We also learned to design consent and image retention into the experience before asking anyone for a photo.

### What's next

For a real retail integration, we would import verified brand size charts, evaluate recommendations with actual fit feedback, and add a durable cache and shared spending limits. A reusable storefront integration can follow after the hackathon prototype is submitted.

## Testing access

The saved example at `PUBLIC_URL/demo` needs no login, photo or API credit. The Studio and widget use the live API only on an instance configured with a server-side Clothsy key. Confirm the production access mode before pasting this field into Devpost.

## Links to fill after verification

- Public demo: `PUBLIC_URL/demo`
- App: `PUBLIC_URL`
- Code repository: https://github.com/dinhhungnoracom/fitwise
- Public video: `VIDEO_URL`

## Evidence and limits to retain when publishing

- One successful synthetic-model try-on is saved at `public/demo/tryon-v2-linen.jpg`.
- A second synthetic-model try-on succeeded locally through the widget on 12 December 2026. The submitted gallery includes captures of that result.
- The size charts are illustrative; the score is uncalibrated.
- No shopper research, measured return reduction, saved looks, share links, production merchant integration, database, or cross-instance budget guard has been completed.
