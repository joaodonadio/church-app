const LINKS = [
  { href: "#assista", t: "Assista" },
  { href: "#ouca", t: "Ouça" },
  { href: "#aovivo", t: "Ao vivo" },
  { href: "#faq", t: "Perguntas" },
  { href: "#historia", t: "Ver a história de novo" },
];

export default function Footer() {
  return (
    <footer className="flex flex-wrap items-start justify-between gap-x-10 gap-y-5 border-t border-[rgba(255,240,220,.1)] bg-bg px-[clamp(20px,5vw,72px)] pt-10 pb-[130px]">
      <div className="flex max-w-[520px] flex-col gap-2">
        <span className="font-serif text-[30px] leading-none">Church App</span>
        <p className="m-0 text-base leading-normal font-semibold text-ink">Projeto de demonstração, sem vínculo oficial com a paróquia.</p>
        <p className="m-0 text-sm leading-normal text-subtle">
          Esta é a versão Nossa Senhora de Fátima do Church App. Horários e clero conforme a Diocese de São Carlos (consulta em dezembro de 2026): pároco Pe. Tadeu Aparecido Germano; vigários Pe. Antônio Alves Pinto (Pe. Toninho) e Pe. Mateus Augusto; diácono Pavan. Confirme na paróquia: Rua Dona Maria Jacinta, 40 · (16) 3364-6013. As ilustrações são baseadas na igreja real e as pessoas desenhadas são fictícias. Vídeos exibidos sempre pelo player oficial do YouTube, com crédito do canal @nsfatimasc. Os vídeos são do canal oficial; as marcações de capítulo são aproximadas. As músicas tocam pelo player oficial do YouTube, a partir dos canais dos artistas e gravadoras; nada é baixado nem copiado para o site.
        </p>
        <p className="m-0 text-sm leading-normal text-subtle">Uma ideia de João Victor Donadio.</p>
      </div>
      <nav aria-label="Rodapé" className="flex flex-wrap gap-x-5 gap-y-1.5 text-[15px]">
        {LINKS.map((l) => (
          <a key={l.href} href={l.href} className="inline-flex min-h-11 items-center text-muted">
            {l.t}
          </a>
        ))}
      </nav>
    </footer>
  );
}
