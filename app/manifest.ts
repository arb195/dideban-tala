import type { MetadataRoute } from "next";

const SHORTCUT_ICON = [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }];

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    scope: "/",
    name: "دیدبان طلا",
    short_name: "دیدبان",
    description: "قیمت طلا، ارز و سکه، حباب بازار و ماشین‌حساب خرید طلا",
    start_url: "/",
    display: "standalone",
    background_color: "#090a0b",
    theme_color: "#090a0b",
    lang: "fa",
    dir: "rtl",
    categories: ["finance"],
    // Long-press on the app icon opens these directly.
    shortcuts: [
      { name: "طلای ۱۸ عیار", short_name: "طلا", url: "/gold", icons: SHORTCUT_ICON },
      { name: "دلار آزاد", short_name: "دلار", url: "/currencies/usd", icons: SHORTCUT_ICON },
      { name: "ماشین‌حساب", url: "/convert", icons: SHORTCUT_ICON },
      { name: "فاکتور خرید طلا", short_name: "فاکتور", url: "/convert?tab=buy", icons: SHORTCUT_ICON }
    ],
    screenshots: [
      { src: "/screenshots/home-narrow.png", sizes: "780x1688", type: "image/png", form_factor: "narrow", label: "همه قیمت‌ها در یک نگاه" },
      { src: "/screenshots/convert-narrow.png", sizes: "780x1688", type: "image/png", form_factor: "narrow", label: "ماشین‌حساب طلا، ارز و سکه" },
      { src: "/screenshots/home-wide.png", sizes: "1280x800", type: "image/png", form_factor: "wide", label: "همه قیمت‌ها در یک نگاه" }
    ],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable"
      }
    ]
  };
}
