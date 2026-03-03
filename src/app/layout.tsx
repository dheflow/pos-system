import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.scss";
import Header from "@/components/layout/Header";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "POS System - Manajemen Pesanan",
  description: "Sistem Point of Sale untuk manajemen restoran",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${inter.variable} ${outfit.variable}`}>
        <Header />
        <main className="main-content">
          {children}
        </main>
      </body>
    </html>
  );
}
