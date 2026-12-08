import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, IBM_Plex_Mono, Instrument_Serif } from "next/font/google";
import { TEMPO_INLINE_SCRIPT } from "@/lib/liturgical";
import "./globals.css";

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});
const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hanken",
  display: "swap",
});
const plex = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Church App · versão Nossa Senhora de Fátima (São Carlos/SP)",
  description:
    "A missa, onde você estiver. Missas gravadas divididas por capítulos, transmissão ao vivo e músicas para rezar. Projeto de demonstração, sem vínculo oficial com a paróquia.",
  openGraph: {
    title: "Church App · versão N. Sra. de Fátima",
    description: "A missa, onde você estiver.",
    locale: "pt_BR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0C0A08",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${instrument.variable} ${hanken.variable} ${plex.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: TEMPO_INLINE_SCRIPT }} />
        <link rel="preload" as="image" href="/thumbs/hero-igreja.webp" fetchPriority="high" />
      </head>
      <body>{children}</body>
    </html>
  );
}
