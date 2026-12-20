import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { NavProgress } from "@/components/nav-progress";
import { Haptics } from "@/components/haptics";
import { RegisterSw } from "@/components/register-sw";
import "./globals.css";

export const metadata: Metadata = {
  title: "KAMI",
  description: "Manage your business in one place.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icons/icon.svg", apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "KAMI" },
};

export const viewport: Viewport = {
  themeColor: "#0F2A44",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Khmer letters for the language switch; other text is unaffected. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-dvh antialiased">
        <Suspense fallback={null}>
          <NavProgress />
        </Suspense>
        <Haptics />
        <RegisterSw />
        {children}
      </body>
    </html>
  );
}
