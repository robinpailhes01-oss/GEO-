import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

// Chargement de la police Inter via next/font (optimisé automatiquement)
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "GEO by RobinAI — Audits GEO automatisés",
  description:
    "Mini-SaaS d'audit GEO (Generative Engine Optimization) automatisé pour clients.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={inter.variable}>
      <body className="min-h-screen bg-muted/30 font-sans">
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
