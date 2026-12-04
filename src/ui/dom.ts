type Filho = string | Node | null | undefined | false;
type Atributos = Record<string, string | boolean | undefined>;

/**
 * Cria elementos sem nunca usar innerHTML: texto entra só como nó de texto, então
 * nada vindo de fora (conteúdo salvo, lições) vira HTML.
 */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  atributos: Atributos = {},
  ...filhos: Filho[]
): HTMLElementTagNameMap[K] {
  const elemento = document.createElement(tag);
  for (const [nome, valor] of Object.entries(atributos)) {
    if (valor === undefined || valor === false) continue;
    if (nome === 'class') elemento.className = String(valor);
    else elemento.setAttribute(nome, valor === true ? '' : valor);
  }
  for (const filho of filhos) {
    if (filho === null || filho === undefined || filho === false) continue;
    elemento.append(typeof filho === 'string' ? document.createTextNode(filho) : filho);
  }
  return elemento;
}
