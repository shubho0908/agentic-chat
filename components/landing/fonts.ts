import localFont from "next/font/local";

export const dmSans = localFont({ src: "./dm-sans.woff2", weight: "400 600" });
export const newsreader = localFont({
  src: "./newsreader.woff2",
  weight: "400",
  adjustFontFallback: "Times New Roman",
});
