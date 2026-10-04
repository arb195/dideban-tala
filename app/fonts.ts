import localFont from "next/font/local";

export const iranSansX = localFont({
  src: [
    { path: "./fonts/IRANSansX/IRANSansX-Thin.woff2", weight: "100", style: "normal" },
    { path: "./fonts/IRANSansX/IRANSansX-UltraLight.woff2", weight: "200", style: "normal" },
    { path: "./fonts/IRANSansX/IRANSansX-Light.woff2", weight: "300", style: "normal" },
    { path: "./fonts/IRANSansX/IRANSansX-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/IRANSansX/IRANSansX-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/IRANSansX/IRANSansX-DemiBold.woff2", weight: "600", style: "normal" },
    { path: "./fonts/IRANSansX/IRANSansX-Bold.woff2", weight: "700", style: "normal" },
    { path: "./fonts/IRANSansX/IRANSansX-ExtraBold.woff2", weight: "800", style: "normal" },
    { path: "./fonts/IRANSansX/IRANSansX-Black.woff2", weight: "900", style: "normal" }
  ],
  variable: "--font-iransansx",
  display: "swap",
  fallback: ["Tahoma", "Segoe UI", "Noto Sans Arabic", "sans-serif"]
});
