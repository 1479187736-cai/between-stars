import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { appUrl } from "@/lib/config";
import { TrackVisitor } from "@/components/TrackVisitor";
import "./globals.css";
import "./sky.css";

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
    default: "Between Stars — Free astrology compatibility reading for two",
    template: "%s · Between Stars",
  },
  description:
    "Explore your connection with two birthdays. Get a free Sun sign reading and share card, then compare your birth charts.",
  keywords: ["synastry", "birth chart compatibility", "relationship astrology", "couples report"],
  openGraph: {
    title: "Between Stars — Free astrology compatibility reading for two",
    description:
      "Explore your connection with two birthdays. Get a free Sun sign reading and share card, then compare your birth charts.",
    type: "website",
    siteName: "Between Stars",
  },
  twitter: {
    card: "summary_large_image",
    title: "Between Stars — Free astrology compatibility reading for two",
    description: "Explore your connection with two birthdays. Get a free Sun sign reading and share card, then compare your birth charts.",
  },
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
