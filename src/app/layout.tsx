import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Eagle - Salão de Beleza Premium | Manicure & Pedicure",
  description: "Agendamento online rápido e personalizado para manicure e pedicure de alto padrão.",
  keywords: ["manicure", "pedicure", "salão de beleza", "alongamento em gel", "fibra de vidro", "stiletto", "unhas de luxo", "estética"],
  authors: [{ name: "Eagle Premium" }],
  openGraph: {
    title: "Eagle - Salão de Beleza Premium",
    description: "Agendamento online rápido e personalizado para manicure e pedicure de alto padrão.",
    url: "https://eagle-premium.vercel.app",
    siteName: "Eagle Premium",
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Eagle - Salão de Beleza Premium",
    description: "Agendamento online rápido e personalizado para manicure e pedicure de alto padrão.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${playfair.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-theme-bg text-theme-text font-sans">{children}</body>
    </html>
  );
}
