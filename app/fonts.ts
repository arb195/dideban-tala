import localFont from "next/font/local";

// Vazirmatn, SIL Open Font License 1.1 (see fonts/Vazirmatn/OFL.txt).
export const vazirmatn = localFont({
  src: "./fonts/Vazirmatn/Vazirmatn-Variable.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-vazirmatn",
  display: "swap",
  fallback: ["Tahoma", "Segoe UI", "Noto Sans Arabic", "sans-serif"]
});
