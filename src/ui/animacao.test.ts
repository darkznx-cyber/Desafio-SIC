import { describe, expect, it } from 'vitest';
import { applyMove, applyNotation, createSolved, type Cube, type Mat3, type Vec3 } from '../engine/cube';
import { FACES, type Move } from '../engine/notation';
import { dadosDoMovimento, indicesDaCamada, rotacionar } from './animacao';

const TODOS_OS_MOVIMENTOS: Move[] = FACES.flatMap((face) => [
  { face, turns: 1 as const },
  { face, turns: 2 as const },
  { face, turns: 3 as const },
]);

const ESTADOS: Cube[] = [
  createSolved(),
  applyNotation(createSolved(), "R U R' U' F2 D L' B U2 R"),
  applyNotation(createSolved(), "L' D2 F R2 U' B' D R' F2 U L2 B"),
];

const colunas = (m: Mat3): Vec3[] => [
  [m[0], m[3], m[6]],
  [m[1], m[4], m[7]],
  [m[2], m[5], m[8]],
];

describe('animação x motor (CA-02)', () => {
  it.each(TODOS_OS_MOVIMENTOS.map((m) => [`${m.face}${m.turns}`, m] as const))(
    'girar o ângulo do movimento %s leva cada cubie ao mesmo lugar e à mesma rotação que o motor',
    (_nome, movimento) => {
      const { eixo, angulo } = dadosDoMovimento(movimento);
      for (const antes of ESTADOS) {
        const depois = applyMove(antes, movimento);
        const naCamada = new Set(indicesDaCamada(antes, movimento));
        antes.cubies.forEach((c, i) => {
          const esperado = depois.cubies[i]!;
          if (!naCamada.has(i)) {
            expect(esperado.pos).toEqual(c.pos);
            expect(esperado.rot).toEqual(c.rot);
            return;
          }
          expect(rotacionar(c.pos, eixo, angulo)).toEqual(esperado.pos);
          expect(colunas(c.rot).map((col) => rotacionar(col, eixo, angulo))).toEqual(colunas(esperado.rot));
        });
      }
    },
  );

  it('a camada de qualquer movimento tem 9 cubies', () => {
    for (const m of TODOS_OS_MOVIMENTOS) {
      expect(indicesDaCamada(createSolved(), m)).toHaveLength(9);
    }
  });
});
