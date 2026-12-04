import type { Face } from '../engine/notation';

/**
 * Esquema de cores do app: base BRANCA (D), topo AMARELO (U), frente VERDE (F),
 * trás AZUL (B), direita LARANJA (R), esquerda VERMELHA (L). É o esquema padrão girado
 * meia volta em torno do eixo da frente, para as lições começarem pela cruz branca embaixo.
 */
export const COR_DA_FACE: Record<Face, string> = {
  U: '#f2d100',
  D: '#f5f5f5',
  F: '#1a9c43',
  B: '#1b5fd1',
  R: '#f07a10',
  L: '#d02525',
};

export const NOME_DA_COR: Record<Face, string> = {
  U: 'amarelo',
  D: 'branco',
  F: 'verde',
  B: 'azul',
  R: 'laranja',
  L: 'vermelho',
};

export const NOME_DA_FACE: Record<Face, string> = {
  U: 'face de cima',
  D: 'face de baixo',
  F: 'face da frente',
  B: 'face de trás',
  R: 'face da direita',
  L: 'face da esquerda',
};

const FACE_DA_NORMAL: Record<string, Face> = {
  '0,1,0': 'U',
  '0,-1,0': 'D',
  '0,0,1': 'F',
  '0,0,-1': 'B',
  '1,0,0': 'R',
  '-1,0,0': 'L',
};

export function faceDaNormal(normal: readonly [number, number, number]): Face {
  const face = FACE_DA_NORMAL[normal.join(',')];
  if (!face) throw new Error(`Normal inválida: ${normal.join(',')}`);
  return face;
}
