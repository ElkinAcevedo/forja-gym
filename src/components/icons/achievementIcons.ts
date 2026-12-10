import type { AchievementIcon } from '@/domain/achievements';

import type { ShapeData } from '../svg/Shape';

/** Insignias de los logros: trazos en un lienzo de 24 × 24, para `StrokeIcon`. */
export const ACHIEVEMENT_SHAPES: Record<AchievementIcon, ShapeData[]> = {
  trophy: [
    { kind: 'path', d: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0z' },
    { kind: 'path', d: 'M7 6H4v2a3 3 0 003 3M17 6h3v2a3 3 0 01-3 3' },
  ],
  flame: [
    {
      kind: 'path',
      d: 'M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7z',
    },
  ],
  dumbbell: [{ kind: 'path', d: 'M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12' }],
  weight: [{ kind: 'path', d: 'M9 7a3 3 0 016 0M7 7h10l3 14H4zM10 15h4' }],
  calendar: [
    { kind: 'rect', x: 3, y: 5, width: 18, height: 16, rx: 2 },
    { kind: 'path', d: 'M3 10h18M8 3v4M16 3v4M8 15h2M14 15h2' },
  ],
  medal: [
    { kind: 'circle', cx: 12, cy: 15, r: 6 },
    { kind: 'path', d: 'M8 3l2 6M16 3l-2 6M8 3h8M12 13v4' },
  ],
  bolt: [{ kind: 'path', d: 'M13 2L4 14h7l-1 8 9-12h-7z' }],
  crown: [{ kind: 'path', d: 'M3 8l4 4 5-7 5 7 4-4-2 11H5zM5 21h14' }],
};
