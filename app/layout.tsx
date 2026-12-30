import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

const editorial = Cormorant_Garamond({
  variable: "--font-editorial",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const interfaceFont = Manrope({
  variable: "--font-interface",
  subsets: ["latin"],
});

const arabicFont = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "TIUCI — Wear Your Presence",
  description: "Premium women's fashion, imagined through an immersive Moroccan luxury boutique.",
  metadataBase: (() => {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ??
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined);
    return siteUrl ? new URL(siteUrl) : undefined;
  })(),
  alternates: {
    languages: {
      en: "/en",
      fr: "/fr",
      ar: "/ar",
    },
  },
  openGraph: {
    title: "TIUCI — Wear Your Presence",
    description: "Premium women's fashion, imagined through an immersive Moroccan luxury boutique.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${editorial.variable} ${interfaceFont.variable} ${arabicFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
