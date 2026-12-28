import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { appUrl } from "@/lib/config";
import { TrackVisitor } from "@/components/TrackVisitor";
import "./globals.css";
import "./sky.css";
import "./collection.css";
import "./connections.css";
import "./portrait.css";
import "./love.css";
import "./discover.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(appUrl()),
  title: {
    default: "Between Stars — Free Astrology Compatibility by Birthday",
    template: "%s · Between Stars",
  },
  description:
    "Compare two birthdays for a free relationship reading. See what draws you together, how the astrology works and what to try next.",
  keywords: ["personal astrology", "birth moon phase", "love personality quiz", "birth chart compatibility"],
  openGraph: {
    type: "website",
    siteName: "Between Stars",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body className="font-sans antialiased">
        <TrackVisitor />
        {children}
      </body>
    </html>
  );
}
