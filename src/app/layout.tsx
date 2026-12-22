import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { translations } from "@/data/i18n";
import { LocalePreference } from "@/components/LocalePreference";
import { ServiceWorker } from "@/components/ServiceWorker";
import "./globals.css";

const title = "Behind the Keys";
const description = translations.fr.description;
const socialTitle = "Behind the Keys — Interactive piano harmony & improvisation lab";
const socialDescription = "Free interactive piano lessons: understand intervals, chord construction, voice leading, Bach's Prelude in X-Ray mode, and improvise with real grand piano sound.";

export const metadata: Metadata = {
  metadataBase: new URL("https://behind-the-keys.sourceae.dev"),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: title,
    title: socialTitle,
    description: socialDescription,
  },
  twitter: { card: "summary_large_image", title: socialTitle, description: socialDescription },
  appleWebApp: { capable: true, statusBarStyle: "default", title },
};

export const viewport: Viewport = {
  themeColor: "#18181B",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="fr" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="font-sans">
        <LocalePreference />
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
