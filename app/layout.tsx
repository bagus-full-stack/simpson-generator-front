import type { Metadata } from "next";
import { Geist, Geist_Mono, Patrick_Hand, Permanent_Marker } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Une police par anime : écriture à la main pour South Park, trait de pinceau pour Naruto.
const southparkFont = Patrick_Hand({ variable: "--font-southpark", weight: "400", subsets: ["latin"] });
const narutoFont = Permanent_Marker({ variable: "--font-naruto", weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Simpsons Maker",
  description: "Transforme un texte ou une photo en personnage des Simpsons, de South Park ou de Naruto.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${southparkFont.variable} ${narutoFont.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
