import { NOME_DA_FACE } from '../content/colors';
import type { Move } from '../engine/notation';

/** Texto falado/lido para um movimento (usado na região `aria-live`). */
export function descreverMovimento(move: Move): string {
  const face = NOME_DA_FACE[move.face];
  if (move.turns === 2) return `Gire a ${face} meia volta.`;
  const sentido = move.turns === 1 ? 'no sentido horário' : 'no sentido anti-horário';
  return `Gire a ${face} um quarto de volta ${sentido}.`;
}
