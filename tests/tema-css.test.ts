import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PALETA, contraste, violacaoDaPaleta } from './ajudantes/cor';

/**
 * Intent 0002: os temas vivem só em tokens de cor no CSS. Estes testes leem `src/styles.css`
 * como texto (RF-01, RF-06, RF-07) e provam que nenhuma cor do cubo entra na interface.
 */
const CSS = readFileSync('src/styles.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const TEMAS = ['escuro', 'claro'] as const;
type Tema = (typeof TEMAS)[number];

const BLOCO_DE_TEMA = /:root[^{}]*\[data-tema='(escuro|claro)'\]\s*\{([^}]*)\}/g;

function tokensPorTema(): Record<Tema, Map<string, string>> {
  const saida: Record<string, Map<string, string>> = {};
  for (const [, tema, corpo] of CSS.matchAll(BLOCO_DE_TEMA)) {
    const tokens = new Map<string, string>();
    for (const [, nome, valor] of corpo!.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) tokens.set(nome!, valor!.trim());
    saida[tema!] = tokens;
  }
  return saida as Record<Tema, Map<string, string>>;
}

const TOKENS = tokensPorTema();

const TOKENS_OBRIGATORIOS = [
  'texto', 'fundo', 'superficie', 'texto-suave', 'borda', 'borda-controle', 'acento', 'texto-no-acento',
  'suave', 'foco', 'cena-centro', 'cena-borda', 'cena-brilho', 'aviso-fundo', 'aviso-borda', 'aviso-texto',
];

/** [texto, fundo, mínimo]: 4,5 para texto e 3 para borda de controle e anel de foco (RF-07). */
const PARES_DE_CONTRASTE: ReadonlyArray<readonly [string, string, number]> = [
  ['texto', 'fundo', 4.5],
  ['texto', 'superficie', 4.5],
  ['texto', 'suave', 4.5],
  ['texto-suave', 'fundo', 4.5],
  ['texto-suave', 'superficie', 4.5],
  ['texto-suave', 'suave', 4.5],
  ['acento', 'fundo', 4.5],
  ['acento', 'superficie', 4.5],
  ['acento', 'suave', 4.5],
  ['texto-no-acento', 'acento', 4.5],
  ['aviso-texto', 'aviso-fundo', 4.5],
  ['borda-controle', 'fundo', 3],
  ['borda-controle', 'superficie', 3],
  ['foco', 'fundo', 3],
  ['foco', 'superficie', 3],
  ['aviso-borda', 'fundo', 3],
];

describe('blocos de tema (RF-01, RF-02)', () => {
  it('existem os dois blocos, com o mesmo conjunto de tokens e todos os obrigatórios', () => {
    expect([...TOKENS.escuro.keys()].sort()).toEqual([...TOKENS.claro.keys()].sort());
    for (const tema of TEMAS) {
      for (const nome of TOKENS_OBRIGATORIOS) expect(TOKENS[tema].has(nome), `${tema}: --${nome}`).toBe(true);
    }
  });

  it('o escuro também vale sem o atributo data-tema (padrão)', () => {
    expect(CSS).toMatch(/:root\s*,\s*:root\[data-tema='escuro'\]/);
  });

  it('cada tema declara color-scheme para os controles nativos', () => {
    const corpos = [...CSS.matchAll(BLOCO_DE_TEMA)].map(([, tema, corpo]) => [tema, corpo] as const);
    expect(corpos.find(([t]) => t === 'escuro')![1]).toMatch(/color-scheme:\s*dark/);
    expect(corpos.find(([t]) => t === 'claro')![1]).toMatch(/color-scheme:\s*light/);
  });

  it('todo token é uma cor hex (#rrggbb ou #rrggbbaa), e o brilho da cena tem exatamente 6 dígitos', () => {
    for (const tema of TEMAS) {
      for (const [nome, valor] of TOKENS[tema]) {
        expect(valor, `${tema}: --${nome}`).toMatch(/^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/i);
      }
      expect(TOKENS[tema].get('cena-brilho'), `${tema}: --cena-brilho`).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });
});

describe('paleta sem as cores do cubo (CA-01, RF-06)', () => {
  it.each(TEMAS)('nenhum token do tema %s viola a regra de matiz, luminância e branco', (tema) => {
    const violacoes = [...TOKENS[tema]].flatMap(([nome, valor]) => {
      const motivo = violacaoDaPaleta(valor);
      return motivo ? [`--${nome} ${valor}: ${motivo}`] : [];
    });
    expect(violacoes).toEqual([]);
  });

  it('as constantes da regra são as da spec (faixa violeta e teto de luminância)', () => {
    expect([PALETA.matizVioletaMin, PALETA.matizVioletaMax]).toEqual([262, 300]);
    expect(PALETA.luminanciaMax).toBe(0.93);
  });
});

describe('contraste (CA-02, RF-07)', () => {
  it.each(TEMAS)('os pares do tema %s atendem 4,5:1 (texto) e 3:1 (borda e foco)', (tema) => {
    const falhas = PARES_DE_CONTRASTE.flatMap(([a, b, minimo]) => {
      const razao = contraste(TOKENS[tema].get(a)!, TOKENS[tema].get(b)!);
      return razao >= minimo ? [] : [`--${a} sobre --${b}: ${razao.toFixed(2)} < ${minimo}`];
    });
    expect(falhas).toEqual([]);
  });
});

/** Valores de declaração (fora dos blocos de tema) que contêm cor literal. */
const NOMES_DE_COR =
  /\b(?:black|white|red|green|blue|yellow|orange|purple|pink|gray|grey|silver|navy|teal|lime|aqua|cyan|magenta|maroon|olive|fuchsia|brown|gold|violet|indigo|crimson|tan|ivory|beige|coral|salmon|khaki|plum|orchid|lavender|turquoise)\b/i;

function coresLiterais(css: string): string[] {
  const achadas: string[] = [];
  for (const [, propriedade, valorBruto] of css.matchAll(/([\w-]+)\s*:\s*([^;{}]+)(?=[;}])/g)) {
    const valor = valorBruto!
      .replace(/var\([^)]*\)/g, '')
      .replace(/(['"]).*?\1/g, '')
      .replace(/url\([^)]*\)/g, '');
    if (/#[0-9a-f]{3,8}\b/i.test(valor) || /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\(/i.test(valor) || NOMES_DE_COR.test(valor)) {
      achadas.push(`${propriedade}: ${valorBruto!.trim()}`);
    }
  }
  return achadas;
}

describe('nenhuma cor literal fora dos blocos de tema (CA-01, RF-01)', () => {
  const foraDosBlocos = CSS.replace(BLOCO_DE_TEMA, '');

  it('o CSS só usa cor por token', () => {
    expect(coresLiterais(foraDosBlocos)).toEqual([]);
  });

  it('o detector enxerga cor literal (ele não passa em branco)', () => {
    expect(coresLiterais('a { color: #fff; }')).toHaveLength(1);
    expect(coresLiterais('a { background: rgba(0, 0, 0, 0.5); }')).toHaveLength(1);
    expect(coresLiterais('a { border-color: red; }')).toHaveLength(1);
    expect(coresLiterais('a { color: var(--texto); border: 1px solid var(--borda); background: transparent; }')).toEqual([]);
    expect(coresLiterais("a { font-family: 'Segoe UI', Arial, sans-serif; }")).toEqual([]);
  });

  it('controles nativos (progress) usam a cor de acento do tema, não o azul do navegador', () => {
    expect(foraDosBlocos).toMatch(/accent-color:\s*var\(--acento\)/);
  });

  it('o anel de foco usa o token de foco', () => {
    expect(foraDosBlocos).toMatch(/:focus-visible\s*\{[^}]*var\(--foco\)/);
  });
});
