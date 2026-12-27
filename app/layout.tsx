import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { appUrl } from "@/lib/config";
import { TrackVisitor } from "@/components/TrackVisitor";
import "./globals.css";
import "./sky.css";
import "./collection.css";
import "./connections.css";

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
    default: "Between Stars — Free Relationship Type Test by Birthday",
    template: "%s · Between Stars",
  },
  description:
    "Discover your relationship type with two birthdays. Share a free Sun sign card or add birth cities to see where you click and clash.",
  keywords: ["synastry", "birth chart compatibility", "relationship astrology", "couples report"],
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
