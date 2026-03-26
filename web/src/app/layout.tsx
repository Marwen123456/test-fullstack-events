import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Events Control Room",
  description: "Gestion web des evenements et des inscriptions clients.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
