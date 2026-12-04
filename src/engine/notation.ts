export const FACES = ['U', 'R', 'F', 'D', 'L', 'B'] as const;
export type Face = (typeof FACES)[number];

/** `turns`: 1 = sentido horário, 2 = meia volta, 3 = anti-horário (apóstrofo). */
export interface Move {
  readonly face: Face;
  readonly turns: 1 | 2 | 3;
}

export class NotationError extends Error {
  constructor(trecho: string) {
    super(`Notação inválida: "${trecho}". Use U, R, F, D, L ou B, opcionalmente com ' ou 2.`);
    this.name = 'NotationError';
  }
}

const MOVIMENTO = /^([URFDLB])(2|')?$/;

export function parse(texto: string): Move[] {
  const normalizado = texto.replace(/[’‘´`]/g, "'").trim();
  if (normalizado === '') return [];
  return normalizado.split(/\s+/).map((trecho) => {
    const m = MOVIMENTO.exec(trecho);
    if (!m) throw new NotationError(trecho);
    const turns = m[2] === '2' ? 2 : m[2] === "'" ? 3 : 1;
    return { face: m[1] as Face, turns };
  });
}

export function formatMove(move: Move): string {
  return move.face + (move.turns === 2 ? '2' : move.turns === 3 ? "'" : '');
}

export function formatMoves(moves: readonly Move[]): string {
  return moves.map(formatMove).join(' ');
}

export function invertMove(move: Move): Move {
  const turns = move.turns === 1 ? 3 : move.turns === 3 ? 1 : 2;
  return { face: move.face, turns };
}

/** Sequência que desfaz a original: ordem contrária, cada giro invertido. */
export function invert(moves: readonly Move[]): Move[] {
  return moves.map(invertMove).reverse();
}
