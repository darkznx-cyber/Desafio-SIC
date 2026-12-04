// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { aoMudarMovimento, reduzirMovimento } from './movimento';

type Ouvinte = (e: { matches: boolean }) => void;

function falsoMatchMedia(inicial: boolean): { disparar(v: boolean): void; ouvintes: Set<Ouvinte> } {
  const ouvintes = new Set<Ouvinte>();
  let valor = inicial;
  vi.stubGlobal('matchMedia', (consulta: string) => ({
    media: consulta,
    get matches() {
      return valor;
    },
    addEventListener: (_: string, o: Ouvinte) => ouvintes.add(o),
    removeEventListener: (_: string, o: Ouvinte) => ouvintes.delete(o),
  }));
  return {
    ouvintes,
    disparar(v) {
      valor = v;
      ouvintes.forEach((o) => o({ matches: v }));
    },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('movimento reduzido (RF-12)', () => {
  it('sem matchMedia (ex.: jsdom), considera que não é para reduzir e não quebra', () => {
    vi.stubGlobal('matchMedia', undefined);
    expect(reduzirMovimento()).toBe(false);
    expect(() => aoMudarMovimento(() => undefined)()).not.toThrow();
  });

  it('lê a preferência do sistema', () => {
    falsoMatchMedia(true);
    expect(reduzirMovimento()).toBe(true);
    falsoMatchMedia(false);
    expect(reduzirMovimento()).toBe(false);
  });

  it('avisa quando a preferência muda e para de avisar depois de cancelar', () => {
    const falso = falsoMatchMedia(false);
    const chamadas: boolean[] = [];
    const cancelar = aoMudarMovimento((v) => chamadas.push(v));
    falso.disparar(true);
    falso.disparar(false);
    cancelar();
    falso.disparar(true);
    expect(chamadas).toEqual([true, false]);
    expect(falso.ouvintes.size).toBe(0);
  });
});
