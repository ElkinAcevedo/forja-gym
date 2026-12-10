/** Celda de un CSV: entre comillas si lleva separador, comillas o salto de línea. */
const cell = (value: string | number | null) => {
  if (value === null) return '';
  const text = String(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/**
 * Texto CSV (RFC 4180, separado por comas, decimales con punto). Empieza con BOM para que
 * Excel lea bien las tildes.
 */
export const toCsv = (rows: readonly (readonly (string | number | null)[])[]) =>
  '﻿' + rows.map((row) => row.map(cell).join(',')).join('\r\n') + '\r\n';
