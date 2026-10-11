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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f7f5" },
    { media: "(prefers-color-scheme: dark)", color: "#090a0b" }
  ],
  colorScheme: "normal"
};

// Executes before React hydrates, avoiding a flash of the wrong theme on reload.
// When no manual preference exists, the device's color scheme is used.
const themeBootstrap = `
(function () {
  var mode = 'system';
  try {
    var saved = localStorage.getItem('dideban-theme-preference');
    if (saved === 'light' || saved === 'dark' || saved === 'system') mode = saved;
  } catch (_) {}
  var dark = mode === 'dark' || (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  var root = document.documentElement;
  root.dataset.theme = dark ? 'dark' : 'light';
  root.dataset.themePreference = mode;
  root.style.colorScheme = root.dataset.theme;
})();
`;

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="fa" dir="rtl" className={iranSansX.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeBootstrap }} /></head>
      <body>
        <Providers>
          {children}
          <PwaRuntime />
        </Providers>
      </body>
    </html>
  );
}
