import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Providers } from "@/app/providers";
import { PwaRuntime } from "@/components/pwa/PwaRuntime";
import { iranSansX } from "@/app/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "دیدبان طلا | تحلیل طلا، ارز و سکه",
  description: "رصد قیمت طلا، دلار و یورو، سکه و حباب، ارزهای پرکاربرد و رمزارزها همراه با مبدل هوشمند واحدهای بازار",
  applicationName: "دیدبان طلا",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" }
    ],
    apple: "/icons/icon-192.png"
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#090a0b",
  colorScheme: "dark"
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="fa" dir="rtl" className={iranSansX.variable}>
      <body>
        <Providers>
          {children}
          <PwaRuntime />
        </Providers>
      </body>
    </html>
  );
}
