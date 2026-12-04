import type * as THREE from 'three';
import type { Cube, Mat3, Vec3 } from '../engine/cube';

/**
 * Único ponto por onde o Three.js enxerga o estado do motor: cada cubie vira uma posição e uma
 * rotação. O Three.js é recebido como parâmetro para o teste poder usar o próprio Three.js
 * (a parte de matemática, sem WebGL) e conferir que o que seria desenhado é o que o motor diz.
 */
export interface TransformDoCubie {
  readonly posicao: Vec3;
  readonly rotacao: Mat3;
}

export function transformsDoEstado(cube: Cube): TransformDoCubie[] {
  return cube.cubies.map((c) => ({ posicao: c.pos, rotacao: c.rot }));
}

export function aplicarTransform(T: typeof THREE, objeto: THREE.Object3D, t: TransformDoCubie): void {
  const r = t.rotacao;
  const matriz = new T.Matrix4().set(
    r[0], r[1], r[2], 0,
    r[3], r[4], r[5], 0,
    r[6], r[7], r[8], 0,
    0, 0, 0, 1,
  );
  objeto.position.set(t.posicao[0], t.posicao[1], t.posicao[2]);
  objeto.quaternion.setFromRotationMatrix(matriz);
}
