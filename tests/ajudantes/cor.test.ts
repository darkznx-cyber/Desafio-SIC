import { describe, expect, it } from 'vitest';
import { COR_DA_FACE, NOME_DA_COR } from '../../src/content/colors';
import { contraste, croma, hexParaRgb, luminancia, matiz, violacaoDaPaleta } from './cor';

describe('cálculos de cor (o detector precisa estar certo para a regra valer)', () => {
  it('matiz dos primários e secundárias', () => {
    expect(matiz(hexParaRgb('#ff0000'))).toBe(0);
    expect(matiz(hexParaRgb('#00ff00'))).toBe(120);
    expect(matiz(hexParaRgb('#0000ff'))).toBe(240);
    expect(matiz(hexParaRgb('#ffff00'))).toBe(60);
    expect(matiz(hexParaRgb('#8000ff'))).toBeCloseTo(270, 0);
  });

  it('croma e luminância', () => {
    expect(croma(hexParaRgb('#808080'))).toBe(0);
    expect(croma(hexParaRgb('#ff0000'))).toBe(1);
    expect(luminancia(hexParaRgb('#ffffff'))).toBeCloseTo(1, 5);
    expect(luminancia(hexParaRgb('#000000'))).toBe(0);
  });

  it('contraste WCAG: preto sobre branco é 21 e a razão é simétrica', () => {
    expect(contraste('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contraste('#ffffff', '#000000')).toBeCloseTo(21, 5);
    expect(contraste('#777777', '#ffffff')).toBeCloseTo(4.48, 1);
  });

  it('lê #rrggbb e #rrggbbaa e rejeita o resto', () => {
    expect(hexParaRgb('#c084fc')).toEqual(hexParaRgb('#c084fc80'));
    expect(() => hexParaRgb('#fff')).toThrow();
    expect(() => hexParaRgb('red')).toThrow();
  });
});

describe('regra de paleta: nenhuma cor do cubo passa (RF-06)', () => {
  it.each(Object.entries(COR_DA_FACE))('o adesivo %s (%s) é barrado', (face, cor) => {
    expect(violacaoDaPaleta(cor), `${NOME_DA_COR[face as keyof typeof NOME_DA_COR]} ${cor}`).not.toBeNull();
  });

  it.each(['#ffffff', '#fafafa', '#f5f5f5', '#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff8000'])(
    'barra %s',
    (cor) => {
      expect(violacaoDaPaleta(cor)).not.toBeNull();
    },
  );

  it.each(['#0f1117', '#c084fc', '#7e22ce', '#6d7385', '#e1e4ee', '#c084fc40'])('deixa passar %s', (cor) => {
    expect(violacaoDaPaleta(cor)).toBeNull();
  });
});
