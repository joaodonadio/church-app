# Church App · versão Nossa Senhora de Fátima — nota técnica

Protótipo de referência: `Landing.dc.html` (scroll-story com ilustrações SVG em camadas em `ilu/`).
Objetivo da versão final: ultra-realismo estilo página de produto da Apple — sequências de imagens renderizadas e controladas pela rolagem.

## Stack
- **Next.js 15 (App Router) + TypeScript + Tailwind**
- **GSAP + ScrollTrigger** (pin + scrub) e **Lenis** (rolagem suave)
- **Canvas 2D** desenhando quadros de uma sequência de imagens (AVIF/WebP), pré-carregada em lotes
- **YouTube IFrame Player API** (`youtube-nocookie.com`) — canal `@nsfatimasc`, channel id `UCtoMvMObTAvN228cmQoBSDA`
- Músicas: YouTube IFrame Player API; gravações completas tocam no player oficial do YouTube (canais oficiais dos artistas), sem hospedar nem baixar música com direitos

## Pipeline 3D (Blender 4.x ou Unreal 5)
1. **Modelagem** a partir das fotos (fachada, entrada, nave). fSpy para casar câmera com as fotos; modelar em blocos e projetar textura (camera projection) para as superfícies vistas de frente.
2. **Personagens**: Mixamo (gratuito, com animações "Walking", "Climbing stairs", "Standing idle", "Singing") ou MetaHuman (Unreal). Fiéis com instâncias + variação de roupa/cor. Rostos nunca reconhecíveis (distância, desfoque de profundidade).
3. **Luz**: exterior com céu HDRI de fim de tarde (Poly Haven, ex.: "kloppenheim_06"); interior com velas (point lights quentes 1800K), vitrais (emissão colorida) e volume (Principled Volume, densidade baixa) para fachos de luz e poeira.
4. **Câmera**: 35 mm, altura 1,60 m, steadicam suave (noise modifier leve). Uma câmera por cena, seguindo o storyboard.
5. **Render**: Cycles, 1920×1080 (desktop) e 1080×1920 (celular), 24 fps, denoise OpenImageDenoise, passes separados para grão/vinheta (aplicados no navegador).
6. **Export**: PNG → `ffmpeg`/`sharp` → AVIF q50 (desktop) e WebP q60 (celular). Meta: ≤ 60 KB por quadro.

## Quais cenas precisam de render e quais funcionam só com imagens

| Cena | Render 3D? | Quadros | Observação |
|---|---|---|---|
| 01 Chegada | Sim (carro, pessoa) | 120 | Fundo pode ser foto/ilustração; carro e pessoa renderizados com sombra separada |
| 02 A porta | Sim (portas, luz volumétrica) | 90 | Corte casado: portas abrindo → clarão |
| 03 Nave e músicas | Sim (fiéis cantando) | 180 | Cartões de música são HTML por cima, não fazem parte do render |
| 04 Altar | Sim (fila, padre) | 100 | Casula em 6 cores (uma por tempo litúrgico) ou tingida via máscara |
| 05 Comunhão | **Não** — imagem estática + brilho CSS | 1 + overlay | Reverência: pouco movimento |
| 06 Olhar para baixo | Parcial: 40 quadros do tilt da câmera | 40 | Transição para a grade feita em CSS 3D (rotateX) |

Total ≈ 530 quadros desktop (~25 MB AVIF) — carregar por cena: a cena N+1 começa a baixar quando a N atinge 50%.

## Versão leve (celular)
- Quadros em 720×1280 WebP, **metade da taxa** (12 fps → 265 quadros, ~8 MB).
- Sem poeira em canvas, sem `backdrop-filter`, grão estático.
- Trilho de rolagem 760vh (desktop 1000vh).
- Se `navigator.connection.saveData` ou `effectiveType` 2g/3g → usar só os quadros-chave (1 por cena) com crossfade.

## Versão estática (`prefers-reduced-motion: reduce`)
- Sem pin e sem scrub: 6 seções empilhadas, cada uma com o quadro-chave da cena, legenda e (na cena 3) os cartões de música clicáveis em grade.
- Fades de 200 ms no máximo; nenhuma câmera se mexe.
- Botão "Pular a história" sempre visível no topo.

## Acessibilidade
- Contraste AA: texto sobre imagem sempre com véu escuro (gradiente ≥ 70% de preto atrás do texto).
- Toda a história tem legenda em `aria-live="polite"`; o canvas é `aria-hidden`.
- Navegação por cenas (botões 01–06) e link "Pular a história" acessíveis por teclado; foco visível (`outline 2px var(--tempo-soft)`).
- Player de vídeo em `role="dialog"` com foco no botão Fechar e Esc para sair.

## Cor do tempo litúrgico
`--tempo` calculada pela data (Advento = 4 domingos antes do Natal; Páscoa pelo algoritmo de Gauss/Meeus).
Advento #7B4FB8 · Natal #E9D9A6 · Tempo Comum #3E9B67 · Quaresma #6E3FA3 · Páscoa #F2E6C2 · Pentecostes #D2433A.
Sempre com uma "tinta" de contraste (branco ou #1A140C) para texto sobre a cor.

## Vídeos (YouTube)
- Listar os vídeos com a **YouTube Data API v3** (`search.list` com `channelId=UCtoMvMObTAvN228cmQoBSDA`, `order=date`), em cache de 1 h numa rota do servidor. Sem a chave, usar o RSS `https://www.youtube.com/feeds/videos.xml?channel_id=UCtoMvMObTAvN228cmQoBSDA`.
- Ao vivo: `https://www.youtube-nocookie.com/embed/live_stream?channel=UCtoMvMObTAvN228cmQoBSDA`.
- Capítulos: ler da descrição do vídeo (linhas `00:00 Entrada`); se não houver, usar marcações aproximadas e indicar isso na tela.
- Sempre exibir o nome do canal e "Abrir no YouTube".

## Dados reais usados
- Endereço: Rua Dona Maria Jacinta, 40 – Jardim Paraíso, São Carlos/SP · (16) 3364-6013
- Horários (Diocese de São Carlos): seg–sáb 5h30, 7h15, 12h, 15h, 17h, 19h30, 21h15 · dom 5h30, 7h15, 8h30, 10h30, 12h15, 15h, 17h, 19h30, 21h15
- Clero: confirmar com a secretaria — as fontes divergem (canal do YouTube lista Pe. Jonas Rafael da Silva como pároco; consulta mais recente lista Pe. Tadeu Aparecido Germano).
- Não usar nomes de fiéis.
