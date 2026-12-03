import { ASSISTANT_OPTIONS, sourceOf, trainingDays } from './assistant';
import { DAY_TEMPLATES, PROGRAMS } from './templates';

const templateIds = DAY_TEMPLATES.map((d) => d.id);

describe('configuraciones del asistente', () => {
  it('hay al menos una para cada rutina popular', () => {
    for (const program of PROGRAMS) {
      expect(ASSISTANT_OPTIONS.some((o) => o.programId === program.id)).toBe(true);
    }
  });

  it.each(ASSISTANT_OPTIONS.map((o) => [`${o.programId} · ${o.name}`, o] as const))(
    '%s: semana de 7 días, entre 2 y 6 de entrenamiento, con días que existen',
    (_name, option) => {
      expect(option.week).toHaveLength(7);
      expect(trainingDays(option.week)).toBeGreaterThanOrEqual(2);
      expect(trainingDays(option.week)).toBeLessThanOrEqual(6);
      for (const day of option.week) {
        if (day !== 'rest') expect(templateIds).toContain(day);
      }
      expect(option.explanation).not.toBe('');
    },
  );

  it('no repite nombre dentro de la misma rutina y número de días', () => {
    const keys = ASSISTANT_OPTIONS.map((o) => `${o.programId}|${trainingDays(o.week)}|${o.name}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it.each(ASSISTANT_OPTIONS.map((o) => [`${o.programId} · ${o.name}`, o] as const))(
    '%s cita una fuente publicada',
    (_name, option) => {
      const source = sourceOf(option);
      expect(source.url).toMatch(/^https:\/\/[^\s]+$/);
      expect(source.name).not.toBe('');
    },
  );
});
