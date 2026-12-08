// Tempo litúrgico pela data → cores --tempo, --tempo-soft, --tempo-ink.
// Advento = 4 domingos antes do Natal; Páscoa pelo algoritmo de Gauss/Meeus.

export type TempoNome = "Advento" | "Natal" | "Tempo Comum" | "Quaresma" | "Páscoa" | "Pentecostes";

/** [cor, cor suave, tinta de contraste para texto sobre a cor] */
export const TEMPOS: Record<TempoNome, [string, string, string]> = {
  Advento: ["#7B4FB8", "#CDB8F0", "#FFFFFF"],
  Natal: ["#E9D9A6", "#F1E5C0", "#1A140C"],
  "Tempo Comum": ["#3E9B67", "#A6DDBB", "#06140C"],
  Quaresma: ["#6E3FA3", "#C6AEE6", "#FFFFFF"],
  Páscoa: ["#F2E6C2", "#F6EDD2", "#1A140C"],
  Pentecostes: ["#D2433A", "#F2A49D", "#FFFFFF"],
};

const DAY = 864e5;

/** Domingo de Páscoa (algoritmo anônimo gregoriano, Meeus/Jones/Butcher). */
export function easter(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

/** Primeiro domingo do Advento: 4 domingos antes do Natal. */
export function adventStart(year: number): Date {
  const xmas = new Date(year, 11, 25);
  const back = (xmas.getDay() || 7) + 21; // domingo anterior ao Natal − 3 semanas
  return new Date(year, 11, 25 - back);
}

export function tempoName(date: Date = new Date()): TempoNome {
  const Y = date.getFullYear();
  const t0 = new Date(Y, date.getMonth(), date.getDate()).getTime();
  const xmas = new Date(Y, 11, 25).getTime();
  if (t0 >= adventStart(Y).getTime() && t0 < xmas) return "Advento";
  // Natal vai até o Batismo do Senhor (aprox. 12 de janeiro)
  if (t0 >= xmas || t0 < new Date(Y, 0, 12).getTime()) return "Natal";
  const E = easter(Y).getTime();
  if (t0 >= E - 46 * DAY && t0 < E) return "Quaresma";
  if (t0 >= E && t0 < E + 49 * DAY) return "Páscoa";
  if (t0 >= E + 49 * DAY && t0 < E + 50 * DAY) return "Pentecostes";
  return "Tempo Comum";
}

export function tempoColors(date: Date = new Date()) {
  const name = tempoName(date);
  const [tempo, soft, ink] = TEMPOS[name];
  return { name, tempo, soft, ink };
}

/**
 * Script inline (roda antes da pintura) que aplica as variáveis do tempo no <html>,
 * para não piscar a cor errada. Mesma lógica de tempoName() escrita em JS puro
 * (o teste em liturgical.test.ts garante que as duas concordam).
 */
export const TEMPO_INLINE_SCRIPT = `(function(){try{
var T=${JSON.stringify(TEMPOS)},D=864e5,d=new Date(),Y=d.getFullYear(),t0=new Date(Y,d.getMonth(),d.getDate()).getTime();
var x=new Date(Y,11,25),X=x.getTime(),adv=new Date(Y,11,25-((x.getDay()||7)+21)).getTime();
var a=Y%19,b=Math.floor(Y/100),c=Y%100,dd=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-dd-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451);
var E=new Date(Y,Math.floor((h+l-7*m+114)/31)-1,((h+l-7*m+114)%31)+1).getTime(),n;
if(t0>=adv&&t0<X)n='Advento';else if(t0>=X||t0<new Date(Y,0,12).getTime())n='Natal';
else if(t0>=E-46*D&&t0<E)n='Quaresma';else if(t0>=E&&t0<E+49*D)n='Páscoa';
else if(t0>=E+49*D&&t0<E+50*D)n='Pentecostes';else n='Tempo Comum';
var C=T[n],s=document.documentElement.style;
s.setProperty('--tempo',C[0]);s.setProperty('--tempo-soft',C[1]);s.setProperty('--tempo-ink',C[2]);
document.documentElement.setAttribute('data-tempo',n);
}catch(err){}})();`;
