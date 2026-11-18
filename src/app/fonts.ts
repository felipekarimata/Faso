import localFont from "next/font/local";

export const lora = localFont({
  src: [
    { path: "../fonts/lora.woff2", style: "normal", weight: "400 700" },
    { path: "../fonts/lora-italic.woff2", style: "italic", weight: "400 700" },
  ],
  variable: "--font-lora",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

/* Poppins substitui a Garet (pedida no brandbook) até chegar o arquivo. Trocar só aqui e em --font-sans. */
export const poppins = localFont({
  src: [
    { path: "../fonts/poppins-latin-300-normal.woff2", weight: "300", style: "normal" },
    { path: "../fonts/poppins-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/poppins-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-poppins",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

/* Assinatura manuscrita da carta dos fundadores. */
export const script = localFont({
  src: [{ path: "../fonts/mrs-saint-delafield.woff2", weight: "400", style: "normal" }],
  variable: "--font-script",
  display: "swap",
  fallback: ["cursive"],
});
