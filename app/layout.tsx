import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { appUrl } from "@/lib/config";
import { TrackVisitor } from "@/components/TrackVisitor";
import "./globals.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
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
    default: "Between Stars — Two charts. The space between them, made readable.",
    template: "%s · Between Stars",
  },
  description:
    "A private, instant synastry report for two people. Real chart calculations, six relationship dimensions, three defining aspects, and a beautiful PDF. One-time $9.90.",
  keywords: ["synastry", "birth chart compatibility", "relationship astrology", "couples report"],
  openGraph: {
    title: "Between Stars — Two charts. The space between them, made readable.",
    description:
      "A private, instant synastry report for two people. Real chart calculations, a beautiful PDF, one-time $9.90.",
    type: "website",
    siteName: "Between Stars",
  },
  twitter: {
    card: "summary_large_image",
    title: "Between Stars — Two charts. The space between them, made readable.",
    description: "A private, instant synastry report for two people. One-time $9.90.",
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
