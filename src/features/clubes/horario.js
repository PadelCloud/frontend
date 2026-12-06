// Horario del club: lista de franjas { dias: [1..7], apertura: 'HH:MM', cierre: 'HH:MM' } (1 = lunes)
const DIAS = ['', 'L', 'M', 'X', 'J', 'V', 'S', 'D'];

function diasTexto(dias) {
  if (dias.length === 7) return 'Todos los días';
  const sorted = [...dias].sort();
  const consecutive = sorted.every((d, i) => i === 0 || d === sorted[i - 1] + 1);
  return consecutive && sorted.length > 2 ? `${DIAS[sorted[0]]}–${DIAS[sorted.at(-1)]}` : sorted.map((d) => DIAS[d]).join(', ');
}

export function horarioTexto(horario) {
  if (!horario?.length) return 'Horario no indicado';
  return horario.map((f) => `${diasTexto(f.dias)} ${f.apertura}–${f.cierre}`).join(' · ');
}

/** El formulario edita una sola franja para todos los días */
export const horarioSimple = (apertura, cierre) => [{ dias: [1, 2, 3, 4, 5, 6, 7], apertura, cierre }];
