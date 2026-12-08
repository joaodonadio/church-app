const PERGUNTAS = [
  {
    p: "Precisa pagar ou criar conta?",
    r: "Não. Você abre o site e assiste. A conta serve só para guardar favoritos e lembretes.",
  },
  {
    p: "De onde vêm os vídeos?",
    r: "Das transmissões publicadas no YouTube pelo canal da paróquia. Cada vídeo aparece no player oficial do YouTube, com o nome do canal sempre visível.",
  },
  {
    p: "Funciona no celular e na TV?",
    r: "Sim. No celular, a página fica mais leve. Na TV ou no computador, use o modo cinema.",
  },
  {
    p: "Assistir pela internet substitui ir à missa?",
    r: "Para quem está doente, idoso, longe ou viajando, acompanhar a missa ajuda a rezar com a comunidade. Para dúvidas sobre o preceito ou sobre receber a comunhão em casa, converse com o padre da sua paróquia.",
  },
  {
    p: "Enxergo pouco. Dá para aumentar a letra?",
    r: "Sim. O site não tem botão próprio para isso: use o zoom do navegador (Ctrl e + no computador, ou abra e afaste dois dedos na tela do celular). O site também acompanha o tamanho de letra configurado no aparelho, funciona com o teclado e com leitores de tela, e a animação fica parada se o seu aparelho pedir menos movimento.",
  },
];

export default function Faq() {
  return (
    <section
      id="faq"
      aria-labelledby="t-faq"
      className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))] gap-x-16 gap-y-8 bg-bg px-[clamp(20px,5vw,72px)] pb-[clamp(80px,10vw,140px)]"
    >
      <div>
        <div className="eyebrow">Perguntas frequentes</div>
        <h2 id="t-faq" className="mt-3.5 mb-0 font-serif text-[clamp(36px,4vw,56px)] leading-none font-normal">
          O que as pessoas perguntam.
        </h2>
      </div>
      <div className="flex flex-col">
        {PERGUNTAS.map((item) => (
          <details key={item.p} className="border-t border-line py-1 last:border-b">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-[18px] text-[19px] font-semibold">
              {item.p}
              <span aria-hidden="true" className="font-mono text-tempo-soft">+</span>
            </summary>
            <p className="mt-0 mb-5 max-w-[620px] text-[17px] leading-[1.6] text-muted">{item.r}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
