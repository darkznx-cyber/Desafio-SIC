import { describe, expect, it } from 'vitest';
import { urlsExternas, usaApiProibida } from './urls';

/** Prova que os detectores de verdade funcionam (N2): eles têm de falhar quando deveriam. */
describe('detector de URLs externas', () => {
  it('acha URLs http e https', () => {
    expect(urlsExternas('x="https://cdn.exemplo.com/a.js" y=http://outro.com/b')).toEqual([
      'https://cdn.exemplo.com/a.js',
      'http://outro.com/b',
    ]);
  });

  it('ignora o identificador de namespace inerte', () => {
    expect(urlsExternas('createElementNS("http://www.w3.org/1999/xhtml", "a")')).toEqual([]);
  });

  it('acha URL protocolo-relativa em atributo de HTML', () => {
    expect(urlsExternas('<script src="//cdn.exemplo.com/a.js"></script>', { html: true })).toEqual(['//cdn.exemplo.com/a.js']);
  });

  it('não acusa "//" de comentário ou de caminho quando o texto não é HTML', () => {
    expect(urlsExternas('const x = 1; // comentário\nconst y = "a//b";')).toEqual([]);
  });
});

describe('detector de APIs proibidas', () => {
  it('acha uso real de innerHTML e de fetch', () => {
    expect(usaApiProibida('document.body.innerHTML = x;')).toBe(true);
    expect(usaApiProibida('await fetch("/api")')).toBe(true);
    expect(usaApiProibida('new WebSocket(u)')).toBe(true);
  });

  it('ignora a palavra citada em comentário', () => {
    expect(usaApiProibida('// nunca usar innerHTML\n/* fetch( */ const a = 1;')).toBe(false);
  });

  it('não acusa código comum', () => {
    expect(usaApiProibida('elemento.textContent = texto;')).toBe(false);
  });
});
