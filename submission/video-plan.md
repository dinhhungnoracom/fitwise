# Fitwise demo video plan

Target: 1:45–2:15, English narration and on-screen text. Record the working app in a browser at a readable desktop viewport. Show an actual generated result or the saved result honestly labelled. Do not imply the saved image is a fresh API call.

| Time | Screen | Narration |
| --- | --- | --- |
| 0:00–0:15 | Home hero, before/after proof | “Buying clothes online leaves two questions: how will it look on me, and which size should I order? Fitwise puts both answers together.” |
| 0:15–0:40 | Studio: consent, sample shopper numbers, linen garment | “An adult shopper gives consent, adds a photo, and selects a piece. The garment carries its own size chart and ease range.” |
| 0:40–1:05 | Real try-on in progress, then result | “Our server uploads the images to Clothsy AI, starts the try-on, and polls until the generated image is ready. The API key stays on the server.” |
| 1:05–1:25 | Result and expanded verdict explanation | “The recommendation shows the chest measurement and the room left in the garment. This is a demo chart and an explainable rule, not a validated return prediction.” |
| 1:25–1:45 | `/demo`, enter a 100 cm measured chest | “Judges can explore the saved Clothsy result without using a credit. Entering a measured chest updates the verdict, while the saved image stays fixed.” |
| 1:45–2:05 | Widget page, show synthetic demo option and garment rail | “A product-page widget shows how the same flow could sit beside a retailer's size choices. Next, we would connect verified brand charts and add durable credit controls.” |

Recording notes:

1. Before recording, confirm the local key balance and choose whether to spend one additional credit for a fresh end-to-end segment. If using the saved result, say so on screen and in the voiceover.
2. Keep any key, `.env.local` file, browser developer tools containing private headers, and personal photos out of frame.
3. Use the synthetic adult model only. Do not use images of minors or unconsenting people.
4. Show the Clothsy AI name and the “AI-generated try-on” label. Avoid third-party trademarks and copyrighted music.
5. Export 1080p or higher, inspect the full video, upload publicly to YouTube or Vimeo, then check the link in a signed-out browser.

A local 75-second narrated draft, `fitwise-video-draft.mp4`, uses real captures of the running app and an English voiceover. It is intentionally not published: the required final video still needs an actual on-device interaction recording showing the consent, try-on wait, and result. The draft can provide the voiceover and cut points once that footage is captured.

For the missing live footage: record the local `/widget` route with the synthetic adult model, visibly check consent, select the linen shirt, click the try-on button, and show the loading state and generated result. Then record `/demo`, enter a measured chest of 100 cm, and show the size verdict update. Restart the local server first if a fresh Clothsy call is desired; the widget may otherwise reuse its in-memory result. A fresh call spends one API credit.
