/** Detectores usados por no-external-urls.test.ts. Têm testes próprios em urls.test.ts. */

// Identificador de namespace XML usado pelo Three.js; não é uma requisição.
const URLS_INERTES = new Set(['http://www.w3.org/1999/xhtml']);

/** URLs que o texto manda carregar de outro domínio. `html` também pega "//host/..." em src/href. */
export function urlsExternas(texto: string, opcoes: { html?: boolean } = {}): string[] {
  const achadas = (texto.match(/https?:\/\/[^\s"'`)<>\\]+/g) ?? []).filter((url) => !URLS_INERTES.has(url));
  if (opcoes.html) {
    achadas.push(...(texto.match(/(?<=(?:src|href)\s*=\s*["']?)\/\/[^\s"'>]+/gi) ?? []));
  }
  return achadas;
}

export function semComentarios(codigo: string): string {
  return codigo.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
}

/** Rede (fetch, XHR, WebSocket...) ou HTML dinâmico (innerHTML...) em código TypeScript. Comentários não contam. */
export function usaApiProibida(codigo: string): boolean {
  return /\b(fetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|innerHTML|outerHTML|insertAdjacentHTML|document\.write)/.test(
    semComentarios(codigo),
  );
}
