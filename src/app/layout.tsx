import type { Metadata, Viewport } from "next";
import { Fraunces, Geist } from "next/font/google";

import { Toaster } from "@/components/ui/sonner";

import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Secret Santa",
    template: "%s · Secret Santa",
  },
  description:
    "Organise ton Secret Santa en famille : tirage au sort et révélation par lien privé.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fbf8f3",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body
        className={`${geist.variable} ${fraunces.variable} antialiased`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
