const PASSOS = [
  {
    n: "1",
    titulo: "Escolha",
    texto: "Uma missa inteira, só um momento dela ou uma playlist para rezar.",
  },
  {
    n: "2",
    titulo: "Assista no seu ritmo",
    texto: "Letra grande, som claro e capítulos para ir direto ao Evangelho ou à bênção.",
  },
  {
    n: "3",
    titulo: "Reze junto",
    texto: "Acompanhe ao vivo nos horários da paróquia, ou quando puder.",
  },
];

export default function ComoFunciona() {
  return (
    <section id="como" aria-labelledby="t-como" className="bg-bg px-[clamp(20px,5vw,72px)] py-[clamp(80px,10vw,140px)]">
      <div className="eyebrow">Como funciona</div>
      <h2
        id="t-como"
        className="mt-3.5 mb-0 max-w-[820px] font-serif text-[clamp(40px,5.4vw,80px)] leading-[.98] font-normal tracking-[-.01em] text-balance"
      >
        Simples como abrir a porta da igreja.
      </h2>
      <ol className="m-0 mt-14 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] p-0">
        {PASSOS.map((passo) => (
          <li key={passo.n} className="flex flex-col gap-3.5 border-t border-line py-7 pr-7">
            <span className="font-serif text-[72px] leading-[.8] text-tempo-soft">{passo.n}</span>
            <span className="text-[22px] font-semibold">{passo.titulo}</span>
            <span className="max-w-[340px] text-[17px] leading-[1.55] text-muted">{passo.texto}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
