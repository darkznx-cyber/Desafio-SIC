// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { iniciarApp } from './app';
import { CHAVE_DO_PROGRESSO } from './progress';

/** Testes de interface (CA-05, RF-06): o que o usuário vê, com o jsdom. */
let raiz: HTMLElement;

beforeEach(() => {
  window.localStorage.clear();
  raiz = document.createElement('div');
  document.body.replaceChildren(raiz);
});

afterEach(() => {
  window.localStorage.clear();
  window.location.hash = '';
});

const abrir = (rota: string): void => {
  window.location.hash = rota;
  iniciarApp(raiz);
};

describe('aviso de progresso ilegível (I4)', () => {
  it('aparece na tela inicial', () => {
    window.localStorage.setItem(CHAVE_DO_PROGRESSO, '{nao e json');
    abrir('#/');
    expect(raiz.textContent).toMatch(/Não consegui ler o progresso/);
  });

  it('aparece também ao abrir uma lição direto pelo link', () => {
    window.localStorage.setItem(CHAVE_DO_PROGRESSO, '{nao e json');
    abrir('#/camadas/3');
    expect(raiz.querySelector('h1')?.textContent).toMatch(/Lição 3/);
    expect(raiz.textContent).toMatch(/Não consegui ler o progresso/);
  });

  it('aparece uma vez só, e só quando há o que avisar', () => {
    abrir('#/');
    expect(raiz.querySelectorAll('.aviso')).toHaveLength(0);
    window.localStorage.setItem(CHAVE_DO_PROGRESSO, '{nao e json');
    abrir('#/camadas/1');
    expect(raiz.querySelectorAll('.aviso')).toHaveLength(1);
  });

  it('nunca transforma o conteúdo salvo em HTML', () => {
    window.localStorage.setItem(CHAVE_DO_PROGRESSO, '<img src=x onerror=alert(1)>');
    abrir('#/');
    expect(raiz.querySelectorAll('img')).toHaveLength(0);
  });
});

describe('progresso na interface (CA-05)', () => {
  it('concluir a lição e "recarregar" (abrir de novo) mostra a lição concluída', () => {
    abrir('#/camadas/2');
    const botao = raiz.querySelector<HTMLButtonElement>('button.concluir')!;
    botao.click();
    expect(botao.getAttribute('aria-pressed')).toBe('true');

    abrir('#/camadas/2');
    expect(raiz.querySelector('button.concluir')?.getAttribute('aria-pressed')).toBe('true');
    abrir('#/');
    expect(raiz.textContent).toMatch(/1 de 7 lições concluídas \(14%\)/);
  });

  it('a lição reflete o progresso feito em outra aba (evento "storage")', () => {
    abrir('#/camadas/2');
    const botao = raiz.querySelector('button.concluir')!;
    expect(botao.getAttribute('aria-pressed')).toBe('false');

    window.localStorage.setItem(CHAVE_DO_PROGRESSO, JSON.stringify({ versao: 1, concluidas: ['camadas-2-cantos-brancos'] }));
    window.dispatchEvent(new StorageEvent('storage', { key: CHAVE_DO_PROGRESSO }));
    expect(raiz.querySelector('button.concluir')?.getAttribute('aria-pressed')).toBe('true');
  });
});
