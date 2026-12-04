/**
 * Pontos de luz discretos atrás do cubo 3D (intent 0002, RF-11). TS puro, sem Three.js e sem DOM,
 * para a regra que importa ser testada: os pontos ficam sempre ATRÁS do cubo e nunca o cobrem.
 *
 * A câmera está em z = +10,5 olhando para a origem e o cubo cabe numa esfera de raio ~2,6
 * (canto de um cubo de aresta 3). Qualquer ponto com z ≤ Z_MAXIMO (−3) está além dessa esfera,
 * então o cubo, que escreve profundidade, sempre o esconde; nenhum ponto passa na frente.
 */
export const MAX_PARTICULAS = 60;
export const Z_MAXIMO = -3;
/** Caixa onde os pontos vivem: x e y em ±x/±y, z entre zMin e Z_MAXIMO. */
export const CAIXA = { x: 6, y: 6, zMin: -9 } as const;

/** Gerador pseudoaleatório pequeno e determinístico (mulberry32). */
function aleatorio(semente: number): () => number {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** `n` pontos como [x, y, z, x, y, z, ...]. `n` é limitado a 0..MAX_PARTICULAS. */
export function gerarParticulas(n: number, semente: number): Float32Array {
  const total = Number.isFinite(n) ? Math.max(0, Math.min(MAX_PARTICULAS, Math.floor(n))) : 0;
  const sorteio = aleatorio(semente);
  const pos = new Float32Array(total * 3);
  for (let i = 0; i < total; i++) {
    pos[i * 3] = (sorteio() * 2 - 1) * CAIXA.x;
    pos[i * 3 + 1] = (sorteio() * 2 - 1) * CAIXA.y;
    pos[i * 3 + 2] = CAIXA.zMin + sorteio() * (Z_MAXIMO - CAIXA.zMin);
  }
  return pos;
}

/** Dá a volta no intervalo [-limite, limite]. */
function darVolta(valor: number, limite: number): number {
  const largura = limite * 2;
  return ((((valor + limite) % largura) + largura) % largura) - limite;
}

/**
 * Faz os pontos derivarem devagar (para cima e um pouco de lado, no máximo ~0,33 unidade por
 * segundo), voltando pelo lado oposto da caixa. Nunca mexe no z. `dt` em segundos; valor
 * inválido, zero ou negativo não faz nada.
 */
export function avancarParticulas(pos: Float32Array, dt: number): void {
  if (!Number.isFinite(dt) || dt <= 0) return;
  for (let i = 0, p = 0; p + 2 < pos.length; i++, p += 3) {
    const vy = 0.15 + ((i * 37) % 10) / 50;
    const vx = (((i * 53) % 7) - 3) / 100;
    pos[p] = darVolta(pos[p]! + vx * dt, CAIXA.x);
    pos[p + 1] = darVolta(pos[p + 1]! + vy * dt, CAIXA.y);
  }
}
