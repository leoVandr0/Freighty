import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "FreightLoad — Freight Marketplace", template: "%s | FreightLoad" },
  description: "Connect with verified truck drivers and ship your cargo safely, quickly, and affordably across Zimbabwe.",
  keywords: ["freight", "logistics", "truck", "cargo", "shipping", "delivery", "Zimbabwe"],
  openGraph: {
    type: "website",
    siteName: "FreightLoad",
    title: "FreightLoad — Freight Marketplace",
    description: "Connect with verified truck drivers and ship your cargo safely.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans`}>
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
