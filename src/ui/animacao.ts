import type { Cube, Vec3 } from '../engine/cube';
import type { Face, Move } from '../engine/notation';

/**
 * Parte pura da animação (sem Three.js): diz qual eixo, qual camada e quantos radianos
 * girar. Os testes provam que girar esse ângulo equivale a `applyMove` do motor, então o
 * 3D e o motor não podem divergir de convenção.
 */
const EIXO_E_SINAL: Record<Face, { eixo: 0 | 1 | 2; sinal: 1 | -1 }> = {
  U: { eixo: 1, sinal: 1 },
  D: { eixo: 1, sinal: -1 },
  R: { eixo: 0, sinal: 1 },
  L: { eixo: 0, sinal: -1 },
  F: { eixo: 2, sinal: 1 },
  B: { eixo: 2, sinal: -1 },
};

export interface DadosDoMovimento {
  readonly eixo: 0 | 1 | 2;
  /** Lado da camada no eixo (+1 ou -1). */
  readonly sinal: 1 | -1;
  /** Radianos em torno do eixo +x/+y/+z (regra da mão direita), como no Three.js. */
  readonly angulo: number;
}

export function dadosDoMovimento(move: Move): DadosDoMovimento {
  const { eixo, sinal } = EIXO_E_SINAL[move.face];
  const quartos = move.turns === 3 ? -1 : move.turns; // 1, 2 ou -1
  // Sentido horário olhando para a face = -90° em torno da normal da face.
  return { eixo, sinal, angulo: -sinal * quartos * (Math.PI / 2) };
}

export function indicesDaCamada(cube: Cube, move: Move): number[] {
  const { eixo, sinal } = EIXO_E_SINAL[move.face];
  const indices: number[] = [];
  cube.cubies.forEach((c, i) => {
    if (c.pos[eixo] === sinal) indices.push(i);
  });
  return indices;
}

/** Gira um vetor em torno de um eixo coordenado e arredonda para inteiros. */
export function rotacionar(v: Vec3, eixo: 0 | 1 | 2, angulo: number): Vec3 {
  const c = Math.cos(angulo);
  const s = Math.sin(angulo);
  const [x, y, z] = v;
  const r: [number, number, number] =
    eixo === 0 ? [x, y * c - z * s, y * s + z * c]
    : eixo === 1 ? [x * c + z * s, y, -x * s + z * c]
    : [x * c - y * s, x * s + y * c, z];
  return [Math.round(r[0]) + 0, Math.round(r[1]) + 0, Math.round(r[2]) + 0];
}

export function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}
