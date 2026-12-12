import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Fitwise — try-on + size verdict",
  description:
    "See the garment on you in seconds, then get a size verdict built from the garment's own measurements. A Clothsy AI try-on, with the decision attached.",
  openGraph: {
    title: "Fitwise — try-on + size verdict",
    description: "Upload a photo, pick a piece, see it on you — and get told whether to size up.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
