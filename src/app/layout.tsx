import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { fontClasses } from "./fonts";
import "./globals.css";

const site = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const metadata: Metadata = {
  metadataBase: new URL(site ? `https://${site}` : "http://localhost:3000"),
  title: "SMRITI: books you watch as you read",
  description: "Read a book in your own language, and every scene paints itself and moves. Then the scenes fade, and come back as you remember them. Make a book of your own from a photo, a page or a voice.",
};
export const viewport: Viewport = { themeColor: "#050817" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontClasses}>
      <body>{children}</body>
    </html>
  );
}
