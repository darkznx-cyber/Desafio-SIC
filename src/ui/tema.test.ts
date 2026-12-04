// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Armazenamento } from './progress';
import { CHAVE_DO_TEMA, CLASSE_DE_TRANSICAO, MS_DA_TRANSICAO, criarTema, lerTemaSalvo } from './tema';

function armazenamentoFalso(inicial: Record<string, string> = {}): Armazenamento & { dados: Map<string, string> } {
  const dados = new Map(Object.entries(inicial));
  return {
    dados,
    getItem: (k) => dados.get(k) ?? null,
    setItem: (k, v) => void dados.set(k, v),
    removeItem: (k) => void dados.delete(k),
  };
}

const armazenamentoQueQuebra = (): Armazenamento => ({
  getItem: () => {
    throw new Error('bloqueado');
  },
  setItem: () => {
    throw new Error('bloqueado');
  },
  removeItem: () => {
    throw new Error('bloqueado');
  },
});

describe('lerTemaSalvo (RF-02, RF-04)', () => {
  it('sem armazenamento ou sem valor salvo, o tema é escuro', () => {
    expect(lerTemaSalvo(null)).toBe('escuro');
    expect(lerTemaSalvo(armazenamentoFalso())).toBe('escuro');
  });

  it('lê os dois valores válidos', () => {
    expect(lerTemaSalvo(armazenamentoFalso({ [CHAVE_DO_TEMA]: 'claro' }))).toBe('claro');
    expect(lerTemaSalvo(armazenamentoFalso({ [CHAVE_DO_TEMA]: 'escuro' }))).toBe('escuro');
  });

  it.each(['', 'Claro', 'CLARO', ' claro', 'claro ', '<script>alert(1)</script>', '{"tema":"claro"}', 'null', '0', 'dark'])(
    'valor inválido ou adulterado %j vira escuro',
    (valor) => {
      expect(lerTemaSalvo(armazenamentoFalso({ [CHAVE_DO_TEMA]: valor }))).toBe('escuro');
    },
  );

  it('se o armazenamento lança erro, o tema é escuro e nada quebra', () => {
    expect(lerTemaSalvo(armazenamentoQueQuebra())).toBe('escuro');
  });
});

describe('criarTema', () => {
  let raiz: HTMLElement;

  beforeEach(() => {
    raiz = document.createElement('html');
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('aplica o tema salvo em data-tema ao criar, sem classe de transição (RF-08)', () => {
    const tema = criarTema(armazenamentoFalso({ [CHAVE_DO_TEMA]: 'claro' }), raiz);
    expect(tema.atual).toBe('claro');
    expect(raiz.dataset.tema).toBe('claro');
    expect(raiz.classList.contains(CLASSE_DE_TRANSICAO)).toBe(false);
  });

  it('sem preferência salva, aplica escuro', () => {
    const tema = criarTema(armazenamentoFalso(), raiz);
    expect(tema.atual).toBe('escuro');
    expect(raiz.dataset.tema).toBe('escuro');
  });

  it('alternar troca o tema, atualiza data-tema e grava a chave', () => {
    const armazenamento = armazenamentoFalso();
    const tema = criarTema(armazenamento, raiz);
    tema.alternar();
    expect(tema.atual).toBe('claro');
    expect(raiz.dataset.tema).toBe('claro');
    expect(armazenamento.dados.get(CHAVE_DO_TEMA)).toBe('claro');
    tema.alternar();
    expect(tema.atual).toBe('escuro');
    expect(raiz.dataset.tema).toBe('escuro');
    expect(armazenamento.dados.get(CHAVE_DO_TEMA)).toBe('escuro');
  });

  it('se setItem lançar erro, o tema vale na sessão e não aparece erro (RF-04)', () => {
    const tema = criarTema(armazenamentoQueQuebra(), raiz);
    expect(() => tema.alternar()).not.toThrow();
    expect(tema.atual).toBe('claro');
    expect(raiz.dataset.tema).toBe('claro');
  });

  it('funciona sem armazenamento (null)', () => {
    const tema = criarTema(null, raiz);
    tema.alternar();
    expect(raiz.dataset.tema).toBe('claro');
  });

  it('a classe de transição existe só durante a troca (RF-08)', () => {
    const tema = criarTema(armazenamentoFalso(), raiz);
    tema.alternar();
    expect(raiz.classList.contains(CLASSE_DE_TRANSICAO)).toBe(true);
    vi.advanceTimersByTime(MS_DA_TRANSICAO - 1);
    expect(raiz.classList.contains(CLASSE_DE_TRANSICAO)).toBe(true);
    vi.advanceTimersByTime(1);
    expect(raiz.classList.contains(CLASSE_DE_TRANSICAO)).toBe(false);
  });

  it('trocas seguidas não deixam a classe presa', () => {
    const tema = criarTema(armazenamentoFalso(), raiz);
    tema.alternar();
    vi.advanceTimersByTime(MS_DA_TRANSICAO / 2);
    tema.alternar();
    vi.advanceTimersByTime(MS_DA_TRANSICAO - 1);
    expect(raiz.classList.contains(CLASSE_DE_TRANSICAO)).toBe(true);
    vi.advanceTimersByTime(1);
    expect(raiz.classList.contains(CLASSE_DE_TRANSICAO)).toBe(false);
  });

  it('com movimento reduzido, troca sem classe de transição (RF-12)', () => {
    const tema = criarTema(armazenamentoFalso(), raiz, { reduzirMovimento: () => true });
    tema.alternar();
    expect(tema.atual).toBe('claro');
    expect(raiz.classList.contains(CLASSE_DE_TRANSICAO)).toBe(false);
  });

  it('a transição configurada cabe no limite de 400 ms (RF-08)', () => {
    expect(MS_DA_TRANSICAO).toBeLessThanOrEqual(400);
  });
});
