/**
 * Fechas de la semana de entrenamiento. La semana empieza el lunes (0 = lunes … 6 = domingo).
 * Los nombres van escritos a mano: el motor de JavaScript de Android no siempre trae los
 * nombres en español.
 */

export const WEEKDAY_NAMES = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
] as const;

/** Iniciales de los días para la tira de la semana (X = miércoles). */
export const WEEKDAY_LETTERS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'] as const;

const MONTH_NAMES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const;

/** Día de la semana empezando en lunes: 0 = lunes … 6 = domingo. */
export const weekdayIndex = (date: Date) => (date.getDay() + 6) % 7;

/** Medianoche local del lunes de la semana de `date`. */
export function startOfWeek(date: Date): Date {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - weekdayIndex(date));
  return monday;
}

/** Los 7 días (lunes a domingo, a medianoche local) de la semana de `date`. */
export function weekDates(date: Date): Date[] {
  const monday = startOfWeek(date);
  return Array.from(
    { length: 7 },
    (_, i) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i),
  );
}

/** "Jueves, 26 de noviembre" */
export const formatLongDate = (date: Date) =>
  `${WEEKDAY_NAMES[weekdayIndex(date)]}, ${date.getDate()} de ${MONTH_NAMES[date.getMonth()]}`;

/** "3 dic": fecha corta para los ejes de las gráficas. */
export const formatShortDate = (date: Date) =>
  `${date.getDate()} ${MONTH_NAMES[date.getMonth()].slice(0, 3)}`;

/** "marzo de 2026" */
export const formatMonthYear = (date: Date) =>
  `${MONTH_NAMES[date.getMonth()]} de ${date.getFullYear()}`;

/** Día local en formato YYYY-MM-DD (así se guardan los días del peso corporal). */
export const toDateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

/** Fecha YYYY-MM-DD válida (existe en el calendario), o `null`. */
export function parseDateKey(text: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text.trim());
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);
  return toDateKey(date) === text.trim() ? date : null;
}

/** Años cumplidos el día `now` por alguien nacido en `birth`. */
export function ageOn(birth: Date, now: Date): number {
  const age = now.getFullYear() - birth.getFullYear();
  const hadBirthday =
    now.getMonth() > birth.getMonth() ||
    (now.getMonth() === birth.getMonth() && now.getDate() >= birth.getDate());
  return hadBirthday ? age : age - 1;
}
