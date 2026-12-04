import { describe, expect, it } from 'vitest';
import { applyNotation, createSolved, toFacelets } from '../engine/cube';
import { formatMoves, invert, parse } from '../engine/notation';
import { LICOES_CAMADAS } from './layers';
import { DUAS_CAMADAS, FACE_DO_TOPO, resolvidos } from './predicados';

/**
 * Teste de cadeia (I3): as lições 4 a 7 precisam funcionar JUNTAS, na ordem do app. A partida é o
 * inverso de "lição 4 + 5 + 6 + 7", então o estado é uma última camada realista e a cada passo a
 * meta da lição tem de valer sem desfazer a anterior. Se uma lição estraga a anterior, falha aqui.
 */
const algoritmoDaLicao = (numero: number): string => LICOES_CAMADAS[numero - 1]!.passos[0]!.movimentos;
const metaDaLicao = (numero: number) => LICOES_CAMADAS[numero - 1]!.meta;

describe('lições 4 a 7 em sequência (CA-03)', () => {
  const sequencia = [4, 5, 6, 7].map(algoritmoDaLicao).join(' ');
  const inicio = applyNotation(createSolved(), formatMoves(invert(parse(sequencia))));
  const depoisDe = (ate: number): string => {
    const algoritmos = [4, 5, 6, 7].filter((n) => n <= ate).map(algoritmoDaLicao);
    return toFacelets(applyNotation(inicio, algoritmos.join(' ')));
  };

  it('a partida tem as duas primeiras camadas prontas e a última camada embaralhada', () => {
    const f = toFacelets(inicio);
    expect(resolvidos(DUAS_CAMADAS)(f)).toBe(true);
    expect(metaDaLicao(7)(f)).toBe(false);
  });

  it('depois da lição 4, a cruz amarela está pronta e as duas camadas seguem intactas', () => {
    const f = depoisDe(4);
    expect(metaDaLicao(4)(f)).toBe(true);
    expect(resolvidos(DUAS_CAMADAS)(f)).toBe(true);
  });

  it('depois da lição 5, a face amarela está completa e a cruz continua pronta', () => {
    const f = depoisDe(5);
    expect(metaDaLicao(5)(f)).toBe(true);
    expect(metaDaLicao(4)(f)).toBe(true);
  });

  it('depois da lição 6, os cantos estão no lugar E a face amarela continua completa', () => {
    const f = depoisDe(6);
    expect(metaDaLicao(6)(f)).toBe(true);
    expect(resolvidos(FACE_DO_TOPO)(f)).toBe(true);
  });

  it('depois da lição 7, o cubo está resolvido', () => {
    expect(metaDaLicao(7)(depoisDe(7))).toBe(true);
  });

  it('as lições 6 e 7 partem de uma face amarela completa (não desfazem a lição 5)', () => {
    for (const numero of [6, 7]) {
      const passo = LICOES_CAMADAS[numero - 1]!.passos[0]!;
      expect(resolvidos(FACE_DO_TOPO)(toFacelets(applyNotation(createSolved(), passo.preparo))), `lição ${numero}`).toBe(true);
    }
  });
});
