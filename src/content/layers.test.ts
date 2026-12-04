import { describe, expect, it } from 'vitest';
import { applyNotation, createSolved, toFacelets } from '../engine/cube';
import { parse } from '../engine/notation';
import { LICOES_CAMADAS } from './layers';

const estado = (notacao: string): string => toFacelets(applyNotation(createSolved(), notacao));
const repetir = (alg: string, vezes: number): string => Array(vezes).fill(alg).join(' ');

describe('trilha Camadas: estrutura (CA-03)', () => {
  it('tem as 7 lições, numeradas de 1 a 7 em ordem, com ids únicos', () => {
    expect(LICOES_CAMADAS.map((l) => l.numero)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(new Set(LICOES_CAMADAS.map((l) => l.id)).size).toBe(7);
  });

  it('toda lição tem título, objetivo e pelo menos um passo com texto', () => {
    for (const licao of LICOES_CAMADAS) {
      expect(licao.titulo.trim()).not.toBe('');
      expect(licao.objetivo.trim()).not.toBe('');
      expect(licao.passos.length).toBeGreaterThan(0);
      for (const passo of licao.passos) expect(passo.texto.trim()).not.toBe('');
    }
  });

  it('toda notação das lições é válida', () => {
    for (const licao of LICOES_CAMADAS) {
      for (const passo of licao.passos) {
        expect(() => parse(passo.preparo)).not.toThrow();
        expect(() => parse(passo.movimentos)).not.toThrow();
      }
    }
  });

  it('a meta de cada lição vale no cubo resolvido', () => {
    const resolvido = estado('');
    for (const licao of LICOES_CAMADAS) expect(licao.meta(resolvido)).toBe(true);
  });
});

describe('trilha Camadas: cada passo ensina o que diz (CA-03)', () => {
  for (const licao of LICOES_CAMADAS) {
    for (const [indice, passo] of licao.passos.entries()) {
      it(`${licao.id}, passo ${indice + 1}: sai de "não feito" para "feito" sem estragar o que já estava pronto`, () => {
        const antes = estado(passo.preparo);
        expect(passo.verifica(antes)).toBe(false);
        expect(passo.invariante(antes)).toBe(true);

        const depois = estado(`${passo.preparo} ${passo.movimentos}`);
        expect(passo.verifica(depois)).toBe(true);
        expect(passo.invariante(depois)).toBe(true);
      });

      if (passo.repeticoes !== undefined) {
        it(`${licao.id}, passo ${indice + 1}: precisa mesmo de ${passo.repeticoes} repetição(ões), nem menos`, () => {
          const unidade = passo.movimentos
            .split(' ')
            .slice(0, passo.movimentos.split(' ').length / passo.repeticoes!)
            .join(' ');
          expect(repetir(unidade, passo.repeticoes!)).toBe(passo.movimentos);
          for (let vezes = 0; vezes < passo.repeticoes!; vezes++) {
            const parcial = estado(`${passo.preparo} ${repetir(unidade, vezes)}`);
            expect(passo.verifica(parcial)).toBe(false);
          }
        });
      }
    }
  }
});
