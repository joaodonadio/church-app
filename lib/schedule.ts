// Horários reais (Diocese de São Carlos) → próxima missa.
// seg–sáb 5h30, 7h15, 12h, 15h, 17h, 19h30, 21h15
// dom 5h30, 7h15, 8h30, 10h30, 12h15, 15h, 17h, 19h30, 21h15

export const WEEKDAY_TIMES: [number, number][] = [[5, 30], [7, 15], [12, 0], [15, 0], [17, 0], [19, 30], [21, 15]];
export const SUNDAY_TIMES: [number, number][] = [[5, 30], [7, 15], [8, 30], [10, 30], [12, 15], [15, 0], [17, 0], [19, 30], [21, 15]];

/** Duração considerada "ao vivo" depois do início da missa. */
export const LIVE_WINDOW_MS = 60 * 60 * 1000;

export const WEEKDAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
export const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

export function timesFor(weekday: number): [number, number][] {
  return weekday === 0 ? SUNDAY_TIMES : WEEKDAY_TIMES;
}

export function formatHour(h: number, m: number): string {
  return h + "h" + (m ? String(m).padStart(2, "0") : "");
}

/** Texto para a tabela: "5h30 · 7h15 · …" */
export function timesLabel(weekday: number): string {
  return timesFor(weekday).map(([h, m]) => formatHour(h, m)).join(" · ");
}

export interface NextMass {
  date: Date;
  /** true se a missa começou há menos de LIVE_WINDOW_MS */
  live: boolean;
}

/** Próxima missa (ou a que está acontecendo agora) a partir de `now`, no fuso local. */
export function nextMass(now: number = Date.now()): NextMass {
  const d = new Date(now);
  for (let add = 0; add < 8; add++) {
    const day = new Date(d.getFullYear(), d.getMonth(), d.getDate() + add);
    for (const [h, m] of timesFor(day.getDay())) {
      const dt = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
      if (now < dt.getTime()) return { date: dt, live: false };
      if (now < dt.getTime() + LIVE_WINDOW_MS) return { date: dt, live: true };
    }
  }
  return { date: new Date(now + 864e5), live: false };
}

export function massLabel(dt: Date): string {
  return `${WEEKDAYS[dt.getDay()]}, ${dt.getDate()} de ${MONTHS[dt.getMonth()]} · ${formatHour(dt.getHours(), dt.getMinutes())}`;
}
