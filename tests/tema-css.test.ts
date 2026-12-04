import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CLASSE_DE_TRANSICAO, MS_DA_TRANSICAO } from '../src/ui/tema';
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
  'brilho', 'grade', 'fio',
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
  ['foco', 'suave', 3],
  ['borda-controle', 'suave', 3],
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
  /\b(?:black|white|red|green|blue|yellow|orange|purple|pink|gray|grey|silver|navy|teal|lime|aqua|cyan|magenta|maroon|olive|fuchsia|brown|gold|violet|indigo|crimson|tan|ivory|beige|coral|salmon|khaki|plum|orchid|lavender|turquoise|whitesmoke|gainsboro|rebeccapurple|(?:light|dark|medium|pale|deep|hot|sky|steel|slate|dim|royal|dodger|forest|sea|midnight|cornflower)[a-z]*|canvas(?:text)?|buttonface|buttontext|field(?:text)?|highlight(?:text)?|linktext|graytext)\b/i;

function coresLiterais(css: string): string[] {
  const achadas: string[] = [];
  for (const [, propriedade, valorBruto] of css.matchAll(/([\w-]+)\s*:\s*([^;{}]+)(?=[;}])/g)) {
    if (propriedade === 'color-scheme') continue; // 'dark' e 'light' aqui não são cores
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
    for (const nome of ['lightgreen', 'darkred', 'skyblue', 'steelblue', 'whitesmoke', 'rebeccapurple', 'Canvas', 'ButtonFace']) {
      expect(coresLiterais(`a { color: ${nome}; }`), nome).toHaveLength(1);
    }
    expect(coresLiterais('a { color-scheme: dark; }')).toEqual([]);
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

/** Corpo do primeiro bloco `@media <consulta> { ... }` (as chaves de dentro são balanceadas). */
function blocoDeMedia(consulta: string): string {
  const inicio = CSS.indexOf(`@media ${consulta}`);
  if (inicio < 0) return '';
  let i = CSS.indexOf('{', inicio);
  const comeco = i + 1;
  let nivel = 0;
  for (; i < CSS.length; i++) {
    if (CSS[i] === '{') nivel++;
    else if (CSS[i] === '}' && --nivel === 0) return CSS.slice(comeco, i);
  }
  return '';
}

const paraMs = (valor: string): number => (valor.endsWith('ms') ? parseFloat(valor) : parseFloat(valor) * 1000);

/** Corpo da regra `seletor { ... }` (a primeira que casa exatamente o seletor). */
function regra(seletor: string): string {
  const escapado = seletor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|\\})\\s*${escapado}\\s*\\{([^}]*)\\}`).exec(CSS)?.[1] ?? '';
}

describe('transição de tema (CA-06, RF-08)', () => {
  it('a duração fica em um token e não passa de 400 ms', () => {
    const valor = /--duracao-tema\s*:\s*([\d.]+m?s)\s*;/.exec(CSS)?.[1];
    expect(valor).toBeDefined();
    expect(paraMs(valor!)).toBeLessThanOrEqual(400);
    expect(MS_DA_TRANSICAO).toBeGreaterThanOrEqual(paraMs(valor!));
    expect(MS_DA_TRANSICAO).toBeLessThanOrEqual(400);
  });

  it('a transição só existe sob a classe de troca e só sem pedido de movimento reduzido', () => {
    const bloco = blocoDeMedia('(prefers-reduced-motion: no-preference)');
    expect(bloco).toContain(`.${CLASSE_DE_TRANSICAO}`);
    expect(bloco).toMatch(/transition:[^;]*var\(--duracao-tema\)/);
    expect(CSS.replace(bloco, '')).not.toContain(CLASSE_DE_TRANSICAO);
  });
});

describe('movimento reduzido (CA-06, RF-12)', () => {
  it('zera animação e transição em tudo, inclusive em ::before e ::after', () => {
    const bloco = blocoDeMedia('(prefers-reduced-motion: reduce)');
    expect(bloco).toMatch(/\*\s*,\s*\*::before\s*,\s*\*::after/);
    expect(bloco).toMatch(/animation:\s*none\s*!important/);
    expect(bloco).toMatch(/transition:\s*none\s*!important/);
  });
});

describe('fundo ambiente (CA-07, RF-09)', () => {
  it('é fixo, atrás do conteúdo e não intercepta toque nem mouse', () => {
    const corpo = regra('.fundo-ambiente');
    expect(corpo).toMatch(/position:\s*fixed/);
    expect(corpo).toMatch(/z-index:\s*-1/);
    expect(corpo).toMatch(/pointer-events:\s*none/);
    expect(corpo).toMatch(/overflow:\s*hidden/);
  });

  it('a grade se move por transform (compositor), não por background-position', () => {
    expect(CSS).toMatch(/@keyframes\s+deriva-grade\s*\{[^@]*?transform:/);
    expect(CSS).not.toMatch(/@keyframes[^{]*\{[^@]*?background-position/);
  });

  it('o wireframe dá a volta completa em 60 s ou mais', () => {
    const duracao = /animation:\s*girar-cubo\s+([\d.]+m?s)/.exec(regra('.cubo-fio'))?.[1];
    expect(duracao).toBeDefined();
    expect(paraMs(duracao!)).toBeGreaterThanOrEqual(60_000);
  });

  it('em tela estreita (até 40rem) o wireframe some e fica só a grade', () => {
    expect(blocoDeMedia('(max-width: 40rem)')).toMatch(/\.cubo-fio\s*\{[^}]*display:\s*none/);
  });

  it('não aparece na impressão', () => {
    expect(blocoDeMedia('print')).toMatch(/\.fundo-ambiente\s*\{[^}]*display:\s*none/);
  });
});

describe('micro-interações (RF-10)', () => {
  it('brilho de borda ao passar o mouse e ao focar, com token, sem tirar o anel de foco', () => {
    expect(CSS).toMatch(/\.trilha:hover[^{]*\{[^}]*var\(--brilho\)/);
    expect(CSS).toMatch(/\.trilha:focus-within[^{]*\{[^}]*var\(--brilho\)/);
    expect(CSS).toMatch(/button:hover[^{]*\{[^}]*var\(--brilho\)/);
    for (const alvo of ['button', '\\.botao-link', 'select']) {
      expect(CSS, `${alvo}:focus-visible`).toMatch(new RegExp(`${alvo}:focus-visible[^{]*\\{[^}]*var\\(--brilho\\)`));
    }
    expect(CSS).toMatch(/a:focus-visible[^{]*\{[^}]*var\(--brilho\)/);
    expect(CSS).not.toMatch(/:focus-visible\s*\{[^}]*outline:\s*none/);
  });

  it('a entrada do conteúdo dura no máximo 250 ms', () => {
    const duracao = /main\s*>\s*\*\s*\{[^}]*animation:\s*entrar\s+([\d.]+m?s)/.exec(CSS)?.[1];
    expect(duracao).toBeDefined();
    expect(paraMs(duracao!)).toBeLessThanOrEqual(250);
    expect(CSS).toMatch(/@keyframes\s+entrar/);
  });
});
