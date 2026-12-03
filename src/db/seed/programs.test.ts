import { PROGRAMS } from './templates';

describe('rutinas populares', () => {
  it.each(PROGRAMS.map((p) => [p.id, p] as const))(
    '%s cita una fuente publicada y trae consejos',
    (_id, program) => {
      expect(program.source.url).toMatch(/^https:\/\/[^\s]+$/);
      expect(program.source.name).not.toBe('');
      expect(program.source.author).not.toBe('');
      expect(program.tips).not.toBe('');
      expect(program.plan.length).toBeGreaterThan(0);
    },
  );
});
