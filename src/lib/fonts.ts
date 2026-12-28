import { Mukta, Tiro_Devanagari_Hindi, Tiro_Devanagari_Marathi } from "next/font/google";

// Only the default language's heading font is preloaded, to save data on slow connections.
const tiroMarathi = Tiro_Devanagari_Marathi({ weight: "400", subsets: ["devanagari", "latin"], variable: "--font-tiro-marathi" });
const tiroHindi = Tiro_Devanagari_Hindi({ weight: "400", subsets: ["devanagari", "latin"], variable: "--font-tiro-hindi", preload: false });
const mukta = Mukta({ weight: ["400", "500", "700"], subsets: ["devanagari", "latin"], variable: "--font-mukta", preload: false });

export const fontVariables = `${tiroMarathi.variable} ${tiroHindi.variable} ${mukta.variable}`;
