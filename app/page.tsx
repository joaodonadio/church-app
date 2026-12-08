import { readFileSync } from "node:fs";
import path from "node:path";
import { ScrollStory } from "@/components/hero/ScrollStory";
import { MiniPlayer } from "@/components/listen/MiniPlayer";
import { AppProvider } from "@/components/providers/AppProvider";
import AoVivo from "@/components/sections/AoVivo";
import { Assista } from "@/components/sections/Assista";
import ComoFunciona from "@/components/sections/ComoFunciona";
import Cta from "@/components/sections/Cta";
import Faq from "@/components/sections/Faq";
import Footer from "@/components/sections/Footer";
import Header from "@/components/sections/Header";
import { Ouca } from "@/components/sections/Ouca";
import { PlayerDialog } from "@/components/watch/PlayerDialog";
import { getFrameManifest } from "@/lib/frames.server";
import { getVideos } from "@/lib/youtube";

// A lista de vídeos é renovada a cada 1 h (ISR).
export const revalidate = 3600;

/** SVGs que usam var(--tempo) precisam ir inline (como imagem de fundo a variável não chega). */
function inlineSvg(name: string): string {
  const raw = readFileSync(path.join(process.cwd(), "public", "ilu", `${name}.svg`), "utf8");
  return raw.replace(/\swidth="\d+"\s+height="\d+"/, ' width="100%" height="100%" style="display:block"');
}

export default async function Home() {
  const data = await getVideos();
  const frames = getFrameManifest();
  const featured = data.domingo[0];

  return (
    <AppProvider>
      <a href="#assista" className="skip-link">
        Pular a história
      </a>
      <Header />
      <ScrollStory filaSvg={inlineSvg("fila")} comunhaoSvg={inlineSvg("comunhao")} frames={frames} />
      <main>
        <Assista data={data} />
        <Ouca />
        <AoVivo />
        <ComoFunciona />
        <Faq />
        <Cta featured={featured} />
      </main>
      <Footer />
      <MiniPlayer />
      <PlayerDialog />
    </AppProvider>
  );
}
