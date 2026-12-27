import { Fraunces, Inter } from "next/font/google";

/** Variable Fraunces with the SOFT/WONK axes (headings, weight 400–500) and its italic (accent words). */
export const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
  style: "normal",
  variable: "--font-fraunces",
  display: "swap",
});

// Italic is used only by the accented headline word; avoid preloading it on every page.
export const frauncesItalic = Fraunces({
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
  style: "italic",
  variable: "--font-fraunces-italic",
  display: "swap",
  preload: false,
});

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
