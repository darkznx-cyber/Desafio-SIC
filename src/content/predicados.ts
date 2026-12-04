import { createSolved, toFacelets } from '../engine/cube';

/**
 * Predicados sobre os 54 adesivos (string de `toFacelets`).
 * Índices: U 0–8, R 9–17, F 18–26, D 27–35, L 36–44, B 45–53; em cada face, de 0 a 8 na ordem de leitura.
 * Esquema de cores do app (ver colors.ts): a base é BRANCA (face D) e o topo é AMARELO (face U).
 */
const RESOLVIDO = toFacelets(createSolved());

export type Predicado = (facelets: string) => boolean;

const faixa = (inicio: number, fim: number): number[] =>
  Array.from({ length: fim - inicio + 1 }, (_, i) => inicio + i);

/** Verdadeiro quando todos os adesivos dos índices estão como no cubo resolvido. */
export function resolvidos(indices: readonly number[]): Predicado {
  return (f) => indices.every((i) => f[i] === RESOLVIDO[i]);
}

/** Verdadeiro quando todos os adesivos FORA dos índices estão como no cubo resolvido. */
export function resolvidosExceto(indices: readonly number[]): Predicado {
  const fora = new Set(indices);
  return resolvidos(faixa(0, 53).filter((i) => !fora.has(i)));
}

export const ARESTA_DF = [28, 25];
export const CRUZ_BASE = [28, 30, 32, 34, 25, 16, 43, 52];
export const OUTRAS_ARESTAS_DA_CRUZ = [30, 32, 34, 16, 43, 52];
export const CANTO_DFR = [29, 26, 15];
export const PRIMEIRA_CAMADA = [...faixa(27, 35), 24, 25, 26, 15, 16, 17, 42, 43, 44, 51, 52, 53];
export const SEGUNDA_CAMADA = [21, 22, 23, 12, 13, 14, 39, 40, 41, 48, 49, 50];
export const DUAS_CAMADAS = [...PRIMEIRA_CAMADA, ...SEGUNDA_CAMADA];
export const ARESTA_FR_DO_MEIO = [23, 12];
export const ARESTA_FL_DO_MEIO = [21, 41];
export const CRUZ_DO_TOPO = [1, 3, 4, 5, 7];
export const FACE_DO_TOPO = faixa(0, 8);
/** Adesivos dos lados (não os de cima) dos 4 cantos da última camada. */
export const ADESIVOS_LATERAIS_DOS_CANTOS_DO_TOPO = [9, 11, 18, 20, 36, 38, 45, 47];
/** Cantos da última camada no lugar certo E virados certo: os de cima mais os laterais. */
export const ADESIVOS_DOS_CANTOS_DO_TOPO = [0, 2, 6, 8, ...ADESIVOS_LATERAIS_DOS_CANTOS_DO_TOPO];
/** Adesivos dos lados (não os de cima) das 4 arestas da última camada. */
export const ADESIVOS_LATERAIS_DAS_ARESTAS_DO_TOPO = [10, 19, 37, 46];
export const TUDO = faixa(0, 53);
