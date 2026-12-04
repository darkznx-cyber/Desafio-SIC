/** Cálculos de cor só para testes (não entra no pacote do app). */

export interface Rgb {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

/** Aceita #rrggbb e #rrggbbaa; o alfa é ignorado. */
export function hexParaRgb(hex: string): Rgb {
  const m = /^#([0-9a-f]{6})(?:[0-9a-f]{2})?$/i.exec(hex);
  if (!m) throw new Error(`Cor hex inválida: ${hex}`);
  const n = parseInt(m[1]!, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

/** Croma = (max − min) / 255. Zero é cinza puro. */
export function croma({ r, g, b }: Rgb): number {
  return (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
}

/** Matiz HSL em graus, de 0 a 360. Sem croma o matiz não existe e devolve 0. */
export function matiz({ r, g, b }: Rgb): number {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d === 0) return 0;
  let h: number;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}

/** Luminância relativa WCAG, de 0 a 1. */
export function luminancia({ r, g, b }: Rgb): number {
  const lin = (v: number): number => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** Razão de contraste WCAG, de 1 a 21. */
export function contraste(a: string, b: string): number {
  const la = luminancia(hexParaRgb(a));
  const lb = luminancia(hexParaRgb(b));
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Regra de paleta da intent 0002 (RF-06). Os limites vivem aqui, num só lugar. */
export const PALETA = {
  /** Até este croma, a cor é neutra (cinza com leve tom) e o matiz não importa. */
  cromaNeutroMax: 0.1,
  /** Acima disso, só vale matiz violeta. */
  matizVioletaMin: 262,
  matizVioletaMax: 300,
  /** Nada mais claro que isto (sem branco puro). */
  luminanciaMax: 0.93,
  /** Cor muito clara precisa de um tom visível: cinza claro sem tom é o branco do cubo. */
  luminanciaClara: 0.8,
  cromaMinimoDaCorClara: 0.035,
} as const;

/** Devolve o motivo de a cor violar a paleta, ou null se ela vale. */
export function violacaoDaPaleta(hex: string): string | null {
  const rgb = hexParaRgb(hex);
  const c = croma(rgb);
  const l = luminancia(rgb);
  if (c > PALETA.cromaNeutroMax) {
    const h = matiz(rgb);
    if (h < PALETA.matizVioletaMin || h > PALETA.matizVioletaMax) {
      return `matiz ${h.toFixed(0)}° fora do violeta (${PALETA.matizVioletaMin}°–${PALETA.matizVioletaMax}°)`;
    }
  }
  if (l > PALETA.luminanciaMax) return `luminância ${l.toFixed(3)} acima de ${PALETA.luminanciaMax}`;
  if (l > PALETA.luminanciaClara && c < PALETA.cromaMinimoDaCorClara) {
    return `cor clara sem tom (croma ${c.toFixed(3)}): parece o branco do cubo`;
  }
  return null;
}
