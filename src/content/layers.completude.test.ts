import { describe, expect, it } from 'vitest';
import { applyNotation, createSolved, toFacelets, type Cube } from '../engine/cube';
import { formatMoves, invert, parse } from '../engine/notation';
import { LICOES_CAMADAS } from './layers';

/**
 * Completude do método (lições 5, 6 e 7): com a cruz de cima pronta e as duas primeiras camadas
 * resolvidas, existem 3^3 (orientações dos cantos) x 4! x 4! / 2 (permutações legais) = 7.776
 * últimas camadas possíveis. O iniciante usa giros do topo (U) e os algoritmos das lições, de
 * qualquer lado do cubo (o mesmo que girar o cubo na mão). Se esse conjunto de movimentos não
 * alcança todos os 7.776 casos, existe uma situação em que o app deixa a pessoa sem saída.
 */
const algoritmo = (numero: number): string => LICOES_CAMADAS[numero - 1]!.passos[0]!.movimentos;

/** U^k alg U^-k: o mesmo algoritmo feito com o cubo girado k quartos de volta. */
function conjugados(alg: string): string[] {
  return [0, 1, 2, 3].map((k) => {
    const giro = Array(k).fill('U').join(' ');
    return [giro, alg, formatMoves(invert(parse(giro)))].filter(Boolean).join(' ');
  });
}

const GERADORES = ['U', ...conjugados(algoritmo(5)), ...conjugados(algoritmo(6)), ...conjugados(algoritmo(7))];
const ESPERADO = 3 ** 3 * 24 * 24 / 2; // 7776

describe('método de camadas é completo na última camada (lições 5 a 7)', () => {
  it(
    `os giros do topo e os algoritmos das lições alcançam todos os ${ESPERADO} casos`,
    () => {
      const vistos = new Map<string, Cube>();
      const inicio = createSolved();
      vistos.set(toFacelets(inicio), inicio);
      const fila: Cube[] = [inicio];
      while (fila.length > 0) {
        const atual = fila.shift()!;
        for (const gerador of GERADORES) {
          const proximo = applyNotation(atual, gerador);
          const chave = toFacelets(proximo);
          if (!vistos.has(chave)) {
            vistos.set(chave, proximo);
            fila.push(proximo);
          }
        }
      }
      expect(vistos.size).toBe(ESPERADO);
    },
    120_000,
  );
});
