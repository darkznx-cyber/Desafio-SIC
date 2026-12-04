// Esqueleto do incremento 0. O modelo real de 27 cubies entra no incremento 1a.
export interface Cube {
  readonly resolvido: boolean;
}

export function createSolved(): Cube {
  return { resolvido: true };
}

export function isSolved(cube: Cube): boolean {
  return cube.resolvido;
}
