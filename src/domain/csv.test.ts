import { toCsv } from './csv';

describe('toCsv', () => {
  it('escapa comas, comillas y saltos, y deja vacíos los nulos', () => {
    expect(
      toCsv([
        ['a', 1.5, null],
        ['Press "pesado", banca', 'x\ny', 0],
      ]),
    ).toBe('﻿a,1.5,\r\n"Press ""pesado"", banca","x\ny",0\r\n');
  });
});
