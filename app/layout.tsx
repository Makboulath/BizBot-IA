import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BizBot IA – L'assistant qui répond à vos clients 24h/24",
  description:
    "Un chatbot IA pour votre commerce : il répond aux questions de vos clients et récupère leurs demandes de réservation ou de devis, jour et nuit.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
