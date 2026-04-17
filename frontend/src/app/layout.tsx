import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FitAi — Entraînement au poids de corps assisté par IA",
  description:
    "Application d'entraînement au poids de corps avec détection de pose en temps réel, comptage des reps, correction de forme et guidage du tempo.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className="dark">
      <body className="bg-gray-950 text-white min-h-screen">{children}</body>
    </html>
  );
}
