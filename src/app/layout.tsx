import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { fontClasses } from "./fonts";
import "./globals.css";

const site = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const metadata: Metadata = {
  metadataBase: new URL(site ? `https://${site}` : "http://localhost:3000"),
  title: "SMRITI: a book that dies when you forget it",
  description: "Read a story and it becomes a world made of Indian letters. Forget it and the world falls apart. Say what you remember, in your own language, and it comes back.",
};
export const viewport: Viewport = { themeColor: "#050817" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontClasses}>
      <body>{children}</body>
    </html>
  );
}
