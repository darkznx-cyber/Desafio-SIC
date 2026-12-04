import { describe, expect, it } from 'vitest';
import { NotationError, formatMoves, invert, parse } from './notation';

describe('notação', () => {
  it('lê movimentos simples, com apóstrofo e com 2', () => {
    expect(parse("R U' F2")).toEqual([
      { face: 'R', turns: 1 },
      { face: 'U', turns: 3 },
      { face: 'F', turns: 2 },
    ]);
  });

  it('aceita o apóstrofo tipográfico e espaços extras', () => {
    expect(parse('  R’   U ')).toEqual([
      { face: 'R', turns: 3 },
      { face: 'U', turns: 1 },
    ]);
  });

  it('texto vazio é uma sequência vazia', () => {
    expect(parse('')).toEqual([]);
    expect(parse('   ')).toEqual([]);
  });

  it.each(['X', 'r', 'R3', "R2'", "R''", 'R-', 'M', 'RU', '1', 'Rw'])(
    'rejeita notação inválida: %s',
    (texto) => {
      expect(() => parse(texto)).toThrow(NotationError);
    },
  );

  it('a mensagem de erro cita o trecho inválido', () => {
    expect(() => parse('R Q U')).toThrow(/Q/);
  });

  it('formata de volta em texto', () => {
    expect(formatMoves(parse("R U' F2 L"))).toBe("R U' F2 L");
  });

  it('inverte uma sequência: ordem contrária e giros opostos', () => {
    expect(formatMoves(invert(parse("R U' F2")))).toBe("F2 U R'");
  });
});
