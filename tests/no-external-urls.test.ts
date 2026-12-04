import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { urlsExternas, usaApiProibida } from './urls';

/**
 * RF-08 / CA-06: em execução o app não pode falar com outro domínio. Este teste faz o build
 * de verdade numa pasta temporária e olha o resultado, em vez de confiar na leitura do código.
 */
function arquivos(pasta: string): string[] {
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome);
    return statSync(caminho).isDirectory() ? arquivos(caminho) : [caminho];
  });
}

let saida: string;
let conteudos: Array<{ arquivo: string; texto: string }>;

beforeAll(async () => {
  saida = mkdtempSync(join(tmpdir(), 'cubo-build-'));
  await build({ logLevel: 'silent', build: { outDir: saida, emptyOutDir: true } });
  conteudos = arquivos(saida).map((arquivo) => ({ arquivo, texto: readFileSync(arquivo, 'utf8') }));
}, 60_000);

afterAll(() => {
  rmSync(saida, { recursive: true, force: true });
});

describe('sem rede externa em execução (CA-06)', () => {
  it('o build tem arquivos', () => {
    expect(conteudos.length).toBeGreaterThan(0);
  });

  it('nenhum arquivo do build contém URL http(s) fora da lista de inertes', () => {
    const achadas = conteudos.flatMap(({ arquivo, texto }) => urlsExternas(texto).map((url) => `${arquivo}: ${url}`));
    expect(achadas).toEqual([]);
  });

  it('o HTML não carrega script, estilo, imagem nem fonte de outro domínio', () => {
    const html = conteudos.find((c) => c.arquivo.endsWith('index.html'))!.texto;
    expect(urlsExternas(html, { html: true })).toEqual([]);
  });

  it('o CSS não importa nada de fora', () => {
    for (const { arquivo, texto } of conteudos.filter((c) => c.arquivo.endsWith('.css'))) {
      expect(texto, arquivo).not.toMatch(/@import|url\(\s*["']?(?:https?:)?\/\//i);
    }
  });
});

describe('o código do app não faz rede nem monta HTML dinâmico', () => {
  it('nada em src/ usa fetch, XMLHttpRequest, WebSocket, EventSource, sendBeacon, innerHTML, outerHTML, insertAdjacentHTML ou document.write', () => {
    const usos = arquivos('src')
      .filter((a) => a.endsWith('.ts') && !a.endsWith('.test.ts'))
      .filter((arquivo) => usaApiProibida(readFileSync(arquivo, 'utf8')));
    expect(usos).toEqual([]);
  });
});
