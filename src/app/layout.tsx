import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Bebas_Neue, Geist } from "next/font/google";
import { DemoBanner, Footer, Header } from "@/components/Chrome";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const bebas = Bebas_Neue({ variable: "--font-bebas", weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "09 Cinema · Ado-Ekiti — Showtimes & Tickets",
  description:
    "The first cinema in Ekiti State. See what's showing, pick your seats and buy tickets online. Concept demo.",
};

export const viewport: Viewport = { themeColor: "#07070a" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} ${bebas.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <DemoBanner />
        <Suspense fallback={<div className="h-[60px]" />}>
          <Header />
        </Suspense>
        <main className="flex-1">{children}</main>
        <Suspense>
          <Footer />
        </Suspense>
      </body>
    </html>
  );
}
