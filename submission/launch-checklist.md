# HackTheFashion submission checklist

Updated 12 December 2026. Use the [official rules](https://hackthefashion-global-26.devpost.com/rules) and [submission page](https://hackthefashion-global-26.devpost.com/) as the source of record. This file tracks evidence, not extra requirements.

## Complete locally

- [x] Source, setup instructions and MIT licence in the Fitwise repository.
- [x] Server-side Clothsy integration, consent gate, widget route, and one successful synthetic-model try-on.
- [x] Saved result and interactive size guidance at `/demo` for credit-free review.
- [x] English submission copy and a 1–3 minute video plan.
- [x] `npm run lint`, `npm test`, and `npm run build` pass on 12 December 2026.

## Still required for submission

- [ ] Confirm eligibility and join the hackathon with the user's Devpost account. The overview currently says “Students only,” while the official rules allow adults and say the rules prevail when materials conflict. An independent developer should check this with the organiser before relying on the overview.
- [ ] Verify rights/provenance for all garment and demo images before putting the repository and video in public. The AutoClaw handoff describes the synthetic model and four garment images as AI generated, but does not retain the generation tool or licence terms.
- [ ] Publish a public repository with licence, or share a private repository with the organiser as specified in the rules. No remote is configured today.
- [ ] Deploy a judge-accessible preview and verify it without login. A deployment without the API key exposes the saved interactive example without spending credits. A live public deployment needs a shared rate limit and spending control first.
- [ ] Capture screenshots of the actual running app: Studio, saved before/after, verdict, widget and mobile view. Avoid any screenshot containing the key or personal photo.
- [ ] Record a 1–3 minute video of the app running, explain the Clothsy AI integration, publish it publicly on YouTube or Vimeo, and verify the link.
- [ ] Paste the verified URLs and screenshots into the Devpost form, review the final English text against the deployed build, then submit before the deadline.

## Deadline discrepancy

The Devpost overview shows **1 January 2027 at 03:30 IST**, its schedule shows the same, and the official rules state **31 December 2026 at 23:45 UTC**. These differ by 1 hour 45 minutes. The working cutoff is **30 December 2026 at 23:00 Vietnam time** to leave a buffer. Do not wait for the later clock.

## Public demo safety

Do not put the local `.env.local` or Clothsy key in Git, a video, or browser code. The project currently has no durable shared credit limit. A public deployment should omit `CLOTHSY_API_KEY` until that guard exists; judges can still explore `/demo`, and the video can show a real local API run.
