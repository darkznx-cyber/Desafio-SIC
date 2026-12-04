import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * RF-08 / CA-06: em execução o app não pode falar com outro domínio. Este teste faz o build
 * de verdade numa pasta temporária e olha o resultado, em vez de confiar na leitura do código.
 */
const URLS_INERTES = new Set([
  // Identificador de namespace XML usado pelo Three.js; não é uma requisição.
  'http://www.w3.org/1999/xhtml',
]);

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
    const achadas: string[] = [];
    for (const { arquivo, texto } of conteudos) {
      for (const url of texto.match(/https?:\/\/[^\s"'`)<>\\]+/g) ?? []) {
        if (!URLS_INERTES.has(url)) achadas.push(`${arquivo}: ${url}`);
      }
    }
    expect(achadas).toEqual([]);
  });

  it('o HTML não carrega script, estilo, imagem nem fonte de outro domínio', () => {
    const html = conteudos.find((c) => c.arquivo.endsWith('index.html'))!.texto;
    expect(html).not.toMatch(/(?:src|href)\s*=\s*["']?(?:https?:)?\/\//i);
  });

  it('o CSS não importa nada de fora', () => {
    for (const { arquivo, texto } of conteudos.filter((c) => c.arquivo.endsWith('.css'))) {
      expect(texto, arquivo).not.toMatch(/@import|url\(\s*["']?(?:https?:)?\/\//i);
    }
  });
});

/** Código-fonte do app (sem testes), com comentários removidos: citar uma palavra num comentário não é usá-la. */
function codigoDoApp(): Array<{ arquivo: string; codigo: string }> {
  return arquivos('src')
    .filter((a) => a.endsWith('.ts') && !a.endsWith('.test.ts'))
    .map((arquivo) => ({
      arquivo,
      codigo: readFileSync(arquivo, 'utf8')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/(^|[^:])\/\/.*$/gm, '$1'),
    }));
}

describe('o código do app não faz requisições de rede', () => {
  it('nada em src/ usa fetch, XMLHttpRequest, WebSocket, EventSource ou sendBeacon', () => {
    const usos = codigoDoApp()
      .filter(({ codigo }) => /\b(fetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon)/.test(codigo))
      .map((c) => c.arquivo);
    expect(usos).toEqual([]);
  });

  it('nada em src/ usa innerHTML, outerHTML, insertAdjacentHTML ou document.write', () => {
    const usos = codigoDoApp()
      .filter(({ codigo }) => /\b(innerHTML|outerHTML|insertAdjacentHTML|document\.write)/.test(codigo))
      .map((c) => c.arquivo);
    expect(usos).toEqual([]);
  });

  it('o detector enxerga um uso real (ele não passa em branco)', () => {
    const exemplo = 'const x = document.body.innerHTML; // comentário';
    expect(/\b(innerHTML)/.test(exemplo.replace(/(^|[^:])\/\/.*$/gm, '$1'))).toBe(true);
  });
});
