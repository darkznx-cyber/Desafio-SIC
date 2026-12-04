import * as T from 'three';
import { describe, expect, it } from 'vitest';
import { LICOES_CAMADAS } from '../content/layers';
import { applyMove, applyNotation, applyMoves, createSolved, type Cube } from '../engine/cube';
import { FACES, parse, type Move } from '../engine/notation';
import { dadosDoMovimento, indicesDaCamada } from './animacao';
import { aplicarTransform, transformsDoEstado } from './transform3d';

/**
 * CA-02: o Three.js só enxerga o estado pelas funções de transform3d. Aqui o próprio Three.js (a
 * parte de matemática, que roda sem WebGL) confere que o que ele desenharia é o que o motor diz.
 */
const arredondar = (v: T.Vector3): [number, number, number] => [Math.round(v.x) + 0, Math.round(v.y) + 0, Math.round(v.z) + 0];

function conferirComOMotor(cubo: Cube): void {
  const transforms = transformsDoEstado(cubo);
  expect(transforms).toHaveLength(27);
  cubo.cubies.forEach((c, i) => {
    const objeto = new T.Object3D();
    aplicarTransform(T, objeto, transforms[i]!);
    expect(arredondar(objeto.position)).toEqual([...c.pos]);
    for (let eixo = 0; eixo < 3; eixo++) {
      const lado = c.home[eixo]!;
      if (lado === 0) continue;
      const normalOriginal = new T.Vector3(0, 0, 0).setComponent(eixo, lado);
      const esperada = [c.rot[eixo]! * lado + 0, c.rot[3 + eixo]! * lado + 0, c.rot[6 + eixo]! * lado + 0];
      expect(arredondar(normalOriginal.applyQuaternion(objeto.quaternion))).toEqual(esperada);
    }
  });
}

describe('transforms do 3D x motor (CA-02)', () => {
  it('no cubo resolvido', () => conferirComOMotor(createSolved()));

  it('depois de cada algoritmo de cada lição, passo a passo', () => {
    for (const licao of LICOES_CAMADAS) {
      for (const passo of licao.passos) {
        let cubo = applyNotation(createSolved(), passo.preparo);
        conferirComOMotor(cubo);
        for (const movimento of parse(passo.movimentos)) {
          cubo = applyMove(cubo, movimento);
          conferirComOMotor(cubo);
        }
      }
    }
  });

  it('em embaralhamentos longos', () => {
    conferirComOMotor(applyNotation(createSolved(), "R U2 F' D L2 B R' U F2 D' L B2 U' R"));
    conferirComOMotor(applyNotation(createSolved(), "L' D2 F R2 U' B' D R' F2 U L2 B D2 R F'"));
  });
});

describe('animação no Three.js x motor (CA-02)', () => {
  const todos: Move[] = FACES.flatMap((face) => [
    { face, turns: 1 as const },
    { face, turns: 2 as const },
    { face, turns: 3 as const },
  ]);
  const estados = [createSolved(), applyNotation(createSolved(), "R U R' U' F2 D L' B U2 R")];
  const EIXOS = [new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1)];

  it.each(todos.map((m) => [`${m.face}${m.turns}`, m] as const))(
    'girar a camada de %s pelo ângulo do movimento, com a regra do Three.js, dá o estado do motor',
    (_nome, movimento) => {
      const { eixo, angulo } = dadosDoMovimento(movimento);
      for (const antes of estados) {
        const depois = applyMoves(antes, [movimento]);
        const camada = new Set(indicesDaCamada(antes, movimento));
        antes.cubies.forEach((c, i) => {
          const objeto = new T.Object3D();
          aplicarTransform(T, objeto, transformsDoEstado(antes)[i]!);
          if (camada.has(i)) objeto.position.applyAxisAngle(EIXOS[eixo]!, angulo);
          expect(arredondar(objeto.position)).toEqual([...depois.cubies[i]!.pos]);
        });
      }
    },
  );
});
