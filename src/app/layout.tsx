import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { ServiceWorker } from "@/components/ServiceWorker";
import "./globals.css";

const title = "Behind the Keys";
const description = "Explore l’harmonie et l’improvisation au piano avec 10 leçons interactives, un clavier visuel et l’Analyse en direct.";

export const metadata: Metadata = {
  metadataBase: new URL("https://behind-the-keys.vercel.app"),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "fr_FR", url: "/", siteName: title, title, description },
  twitter: { card: "summary_large_image", title, description },
  appleWebApp: { capable: true, statusBarStyle: "default", title },
};

export const viewport: Viewport = {
  themeColor: "#18181B",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="fr" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="font-sans">
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
