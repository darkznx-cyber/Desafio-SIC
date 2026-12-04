// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LICOES_CAMADAS } from '../src/content/layers';
import { iniciarApp } from '../src/ui/app';
import { CHAVE_DO_PROGRESSO } from '../src/ui/progress';
import { TEXTO_DE_PRIVACIDADE } from '../src/ui/privacy';
import { CHAVE_DO_TEMA } from '../src/ui/tema';

const html = readFileSync('index.html', 'utf8');

/** O único <script> inline do index.html (sem src): aplica o tema antes da primeira pintura (RF-05). */
function scriptInline(): string {
  const achados = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
  expect(achados.length).toBe(1);
  return achados[0]![1]!;
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-tema');
  document.body.replaceChildren();
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('script inline do index.html (CA-05)', () => {
  it('usa a mesma chave e os mesmos valores do módulo de tema e não tem URL', () => {
    const script = scriptInline();
    expect(script).toContain(`'${CHAVE_DO_TEMA}'`);
    expect(script).toContain("'claro'");
    expect(script).toContain("'escuro'");
    expect(script).not.toMatch(/https?:\/\//i);
    expect(script).not.toMatch(/innerHTML|fetch\(|XMLHttpRequest/);
  });

  const aplicar = (valor: string | null): string | undefined => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-tema');
    if (valor !== null) localStorage.setItem(CHAVE_DO_TEMA, valor);
    new Function(scriptInline())();
    return document.documentElement.dataset.tema;
  };

  it('escolhe claro só para o literal claro', () => {
    expect(aplicar('claro')).toBe('claro');
  });

  it.each([null, 'escuro', '', 'Claro', '<script>', '{"tema":"claro"}', 'dark'])(
    'qualquer outro valor (%j) vira escuro',
    (valor) => {
      expect(aplicar(valor)).toBe('escuro');
    },
  );

  it('se o localStorage lançar erro, cai no escuro sem quebrar', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('bloqueado');
      },
    });
    document.documentElement.removeAttribute('data-tema');
    expect(() => new Function(scriptInline())()).not.toThrow();
    expect(document.documentElement.dataset.tema).toBe('escuro');
  });
});

describe('botão de tema no cabeçalho (CA-04)', () => {
  const montar = (): { botao: HTMLButtonElement; raiz: HTMLElement } => {
    const raiz = document.createElement('div');
    document.body.append(raiz);
    iniciarApp(raiz);
    const botao = raiz.querySelector<HTMLButtonElement>('header .tema-botao');
    expect(botao).not.toBeNull();
    return { botao: botao!, raiz };
  };

  it('é um <button> nativo (Enter e Espaço funcionam), com nome acessível e aria-pressed', () => {
    const { botao } = montar();
    expect(botao.tagName).toBe('BUTTON');
    expect(botao.type).toBe('button');
    expect(botao.textContent).toBe('Tema escuro');
    expect(botao.getAttribute('aria-pressed')).toBe('true');
    expect(document.documentElement.dataset.tema).toBe('escuro');
  });

  it('o clique alterna o tema, grava a escolha e atualiza aria-pressed', () => {
    const { botao } = montar();
    botao.click();
    expect(document.documentElement.dataset.tema).toBe('claro');
    expect(localStorage.getItem(CHAVE_DO_TEMA)).toBe('claro');
    expect(botao.getAttribute('aria-pressed')).toBe('false');
    botao.click();
    expect(document.documentElement.dataset.tema).toBe('escuro');
    expect(botao.getAttribute('aria-pressed')).toBe('true');
  });

  it('começa em claro quando claro estava salvo', () => {
    localStorage.setItem(CHAVE_DO_TEMA, 'claro');
    const { botao } = montar();
    expect(document.documentElement.dataset.tema).toBe('claro');
    expect(botao.getAttribute('aria-pressed')).toBe('false');
  });
});

describe('fundo ambiente (CA-07, RF-09)', () => {
  it('é decorativo (aria-hidden), tem o cubo de arame com 6 faces e vem fora da ordem de leitura', () => {
    const raiz = document.createElement('div');
    document.body.append(raiz);
    iniciarApp(raiz);
    const fundo = raiz.querySelector('.fundo-ambiente');
    expect(fundo).not.toBeNull();
    expect(fundo!.getAttribute('aria-hidden')).toBe('true');
    expect(fundo!.querySelectorAll('.cubo-fio > span')).toHaveLength(6);
    expect(fundo!.textContent).toBe('');
    expect(fundo!.querySelector('a, button, input, [tabindex]')).toBeNull();
  });
});

describe('estados não dependem só de cor (CA-09, RF-14)', () => {
  it('lição concluída leva ✓ e a palavra "concluída", não só uma cor', () => {
    localStorage.setItem(CHAVE_DO_PROGRESSO, JSON.stringify({ versao: 1, concluidas: [LICOES_CAMADAS[0]!.id] }));
    const raiz = document.createElement('div');
    document.body.append(raiz);
    iniciarApp(raiz);
    const selo = raiz.querySelector('.selo');
    expect(selo?.textContent).toMatch(/✓/);
    expect(selo?.textContent).toMatch(/concluída/);
  });

  it('o aviso de progresso ilegível começa com a palavra "Aviso:"', () => {
    localStorage.setItem(CHAVE_DO_PROGRESSO, '{ não é json');
    const raiz = document.createElement('div');
    document.body.append(raiz);
    iniciarApp(raiz);
    const aviso = raiz.querySelector('.aviso');
    expect(aviso).not.toBeNull();
    expect(aviso!.textContent?.startsWith('Aviso:')).toBe(true);
  });
});

describe('privacidade do tema (CA-10)', () => {
  it('o aviso diz que a escolha de tema também fica só no aparelho', () => {
    expect(TEXTO_DE_PRIVACIDADE).toMatch(/tema/i);
    const raiz = document.createElement('div');
    document.body.append(raiz);
    iniciarApp(raiz);
    expect(raiz.querySelector('footer .privacidade')?.textContent).toContain(TEXTO_DE_PRIVACIDADE);
  });

  it('"Apagar meu progresso" apaga o progresso e não apaga o tema', () => {
    localStorage.setItem(CHAVE_DO_TEMA, 'claro');
    localStorage.setItem(CHAVE_DO_PROGRESSO, JSON.stringify({ versao: 1, concluidas: [] }));
    vi.stubGlobal('confirm', () => true);
    const raiz = document.createElement('div');
    document.body.append(raiz);
    iniciarApp(raiz);
    const apagar = [...raiz.querySelectorAll('button')].find((b) => b.textContent === 'Apagar meu progresso');
    expect(apagar).toBeDefined();
    apagar!.click();
    expect(localStorage.getItem(CHAVE_DO_PROGRESSO)).toBeNull();
    expect(localStorage.getItem(CHAVE_DO_TEMA)).toBe('claro');
  });
});
