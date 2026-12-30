import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const font = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-main", display: "swap" });

export const metadata: Metadata = {
  title: "BizBot IA – L'assistant qui répond à vos clients 24h/24",
  description:
    "Un chatbot IA pour votre commerce : il répond aux questions de vos clients et récupère leurs demandes de réservation ou de devis, jour et nuit.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={font.variable}>
      <body>{children}</body>
    </html>
  );
}
