# Church App · versão Nossa Senhora de Fátima

**A missa, onde você estiver.** Uma landing page em que o visitante "vai à missa" rolando a tela —
chega de carro, sobe os degraus, as portas se abrem, a nave canta, a comunhão — e no fim encontra
uma área de vídeos (estilo Netflix) e de música (estilo Spotify).

Feita para quem não pode ir à igreja hoje: idosos, doentes, quem mora longe, quem está viajando.

🔗 **Site:** https://church-app-fatima.vercel.app

> Projeto de demonstração, **sem vínculo oficial** com a Paróquia Nossa Senhora de Fátima de
> São Carlos/SP. Vídeos exibidos sempre pelo player oficial do YouTube, com crédito do canal
> [@nsfatimasc](https://www.youtube.com/@nsfatimasc).

---

## O que tem

| | |
|---|---|
| **História em 6 cenas** | Chegada · A porta · A nave e as músicas · O altar · A comunhão · O olhar para baixo. Uma rolagem de 1000vh (760vh no celular) controla tudo: câmera, paralaxe, portas, luz dos vitrais, poeira, velas. |
| **Assista** | Missa em destaque, fileiras com cards que expandem e mostram os capítulos, "Momentos da missa", player em diálogo (`youtube-nocookie`), modo cinema, Esc para fechar. |
| **Ouça** | 6 playlists, músicas completas pelo YouTube IFrame Player API (player oficial, canais dos artistas), link para o vídeo no YouTube, mini-player fixo. A música abaixa 88% durante a comunhão. |
| **Ao vivo** | Contagem regressiva para a próxima missa pelos horários reais, botão da transmissão ao vivo e lembrete 10 min antes. |
| **Tempo litúrgico** | A cor do site (`--tempo`) muda sozinha: Advento, Natal, Tempo Comum, Quaresma, Páscoa e Pentecostes (Páscoa pelo algoritmo de Gauss/Meeus). |
| **Acessibilidade** | Legendas da história em `aria-live`, navegação por cenas pelo teclado, foco visível, diálogo com foco preso, contraste AA. Com "reduzir movimento" ligado, a história vira 6 quadros empilhados, sem animação. |

**Lighthouse (desktop):** Desempenho 86–93 · Acessibilidade 100 · Boas práticas 100 · SEO 100.

## Tecnologias

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · GSAP + ScrollTrigger · Lenis · YouTube IFrame Player API ·
YouTube Data API v3 · Vitest · Vercel.

Fontes: Instrument Serif (títulos), Hanken Grotesk (texto), IBM Plex Mono (rótulos).

## Rodar no seu computador

Precisa do [Node.js](https://nodejs.org) 20 ou mais novo.

```bash
npm install
cp .env.example .env.local   # e coloque sua chave do YouTube (veja abaixo)
npm run dev                  # abre em http://localhost:3000
```

Outros comandos:

```bash
npm test          # testes (tempo litúrgico, horários, leitura de capítulos)
npm run lint      # ESLint
npm run build     # build de produção
npm run thumbs    # regenera as miniaturas WebP a partir dos SVGs
```

## Chave da YouTube Data API

A lista de vídeos vem do canal pela **YouTube Data API v3** (rota `/api/videos`, cache de 1 hora),
e os capítulos são lidos da descrição de cada vídeo (linhas como `00:00 Entrada`). A cota gratuita
(10.000 unidades por dia) sobra para este site, e não precisa de cartão.

1. Entre em [console.cloud.google.com](https://console.cloud.google.com) com sua conta Google.
2. Crie um projeto (ex.: `church-app`).
3. Em **APIs e serviços → Biblioteca**, procure **YouTube Data API v3** e clique em **Ativar**.
4. Em **APIs e serviços → Credenciais → Criar credenciais → Chave de API**, copie a chave.
5. (Recomendado) Em **Restringir chave → Restrições de API**, deixe só a YouTube Data API v3.
6. Coloque a chave:
   - no computador, no arquivo `.env.local`: `YOUTUBE_API_KEY=sua-chave`
   - na Vercel: **Project → Settings → Environment Variables** → `YOUTUBE_API_KEY`, e faça um novo deploy.

Sem a chave, o site continua no ar com os vídeos fixos do canal e avisa no log do servidor.

## Estrutura

```
app/
  page.tsx                 monta o herói e as seções
  api/videos/route.ts      vídeos do canal (YouTube Data API), cache 1 h
components/
  hero/                    ScrollStory (ScrollTrigger + Lenis), 6 cenas, FrameSequence, SongCard, StaticStory
  watch/                   Row, Card, PlayerDialog
  listen/                  Playlists, TrackList, MiniPlayer
  live/                    Countdown
  sections/                Header, Assista, Ouça, Ao vivo, Como funciona, FAQ, CTA, Footer
lib/
  liturgical.ts            tempo litúrgico pela data
  schedule.ts              horários reais → próxima missa
  audio.ts                 controle do player de música (com ducking na comunhão)
  youtube.ts               API do YouTube, capítulos, títulos
public/
  ilu/                     ilustrações SVG da igreja (camadas)
  thumbs/                  miniaturas WebP geradas dos SVGs
  frames/                  sequências renderizadas (opcional, veja abaixo)
scripts/
  thumbs.mjs               gera as miniaturas
  blender/church.py        cena 3D procedural para renderizar as sequências
  encode-frames.mjs        PNG → AVIF (desktop) / WebP (celular)
```

### Como o herói funciona

Um único `ScrollTrigger` com `scrub` leva o progresso `p` de 0 a 1. A cada quadro, `p` vira dezenas de
variáveis CSS no palco (`--s1`, `--doorOpen`, `--z`, `--comm`, `--grid`…) e as camadas se movem só com
`transform` e `opacity` — sem re-render do React. As janelas de tempo estão em
[`components/hero/story.ts`](components/hero/story.ts). Para depurar, rode no console
`window.__forceP = 0.45`.

## Renders do Blender (sequências de imagens)

O herói já está pronto para trocar a ilustração de cada cena por uma sequência renderizada, como nas
páginas de produto da Apple. Cena com quadros em `public/frames/{cena}/` → o canvas desenha a
sequência (pré-carregada em lotes; a cena seguinte começa a baixar na metade da anterior; em conexão
lenta ou economia de dados, só o quadro-chave). Cena sem quadros → continua a ilustração.

```bash
# 1. renderizar (Blender 4.2+), uma cena e variante por vez
blender -b -P scripts/blender/church.py -- --scene 02-porta --variant desktop --out C:/tmp/frames
blender -b -P scripts/blender/church.py -- --scene 02-porta --variant mobile  --out C:/tmp/frames
# 2. converter para o formato do site
node scripts/encode-frames.mjs C:/tmp/frames
# 3. build — o site detecta os quadros sozinho
npm run build
```

O `church.py` monta uma versão procedural e estilizada da igreja (fachada em "A" com empena de vidro,
torre de tijolo, nave, bancos, altar, rosácea, velas) e serve como ponto de partida. Para o
ultra-realismo descrito em [`docs/NOTA-TECNICA.md`](docs/NOTA-TECNICA.md), a cena precisa ser
modelada a partir das fotos (fSpy + projeção de câmera) antes de renderizar.

## Dados usados

- Endereço: Rua Dona Maria Jacinta, 40 – Jardim Paraíso, São Carlos/SP · (16) 3364-6013
- Horários (Diocese de São Carlos): seg–sáb 5h30, 7h15, 12h, 15h, 17h, 19h30, 21h15 ·
  dom 5h30, 7h15, 8h30, 10h30, 12h15, 15h, 17h, 19h30, 21h15
- As ilustrações são baseadas na igreja real; as pessoas desenhadas são fictícias.
- Créditos completos em [`docs/CREDITOS.md`](docs/CREDITOS.md).

## Licença

Código sob licença [MIT](LICENSE). Os vídeos pertencem ao canal @nsfatimasc e as músicas citadas aos
seus autores; o site só toca as gravações pelo player oficial do YouTube.

Uma ideia de João Victor Donadio.
