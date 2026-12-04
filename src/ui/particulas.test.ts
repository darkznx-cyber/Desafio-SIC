import { describe, expect, it } from 'vitest';
import { CAIXA, MAX_PARTICULAS, Z_MAXIMO, avancarParticulas, gerarParticulas } from './particulas';

/** Metade da aresta do cubo 3D das lições (cubies em -1..1, com folga) e a posição da câmera em z. */
const METADE_DO_CUBO = 1.5;
const CAMERA_Z = 10.5;

function pontos(pos: Float32Array): Array<[number, number, number]> {
  const lista: Array<[number, number, number]> = [];
  for (let i = 0; i < pos.length; i += 3) lista.push([pos[i]!, pos[i + 1]!, pos[i + 2]!]);
  return lista;
}

describe('pontos de luz atrás do cubo (CA-08, RF-11)', () => {
  it('o plano limite fica atrás de qualquer ponto do cubo, mesmo girado', () => {
    // O ponto mais distante do centro é um canto: raio = metade da aresta × √3.
    expect(Z_MAXIMO).toBeLessThan(-METADE_DO_CUBO * Math.sqrt(3));
    expect(Z_MAXIMO).toBeGreaterThan(-CAMERA_Z);
  });

  it('gera no máximo 60 pontos, mesmo se pedirem mais', () => {
    expect(MAX_PARTICULAS).toBe(60);
    expect(gerarParticulas(60, 1)).toHaveLength(180);
    expect(gerarParticulas(1000, 1)).toHaveLength(MAX_PARTICULAS * 3);
  });

  it.each([0, -5, Number.NaN, Number.POSITIVE_INFINITY * 0])('pedido inválido (%s) gera zero ou o limite, nunca quebra', (n) => {
    expect(gerarParticulas(n, 1).length % 3).toBe(0);
    expect(gerarParticulas(n, 1).length).toBeLessThanOrEqual(MAX_PARTICULAS * 3);
  });

  it('é determinística por semente', () => {
    expect([...gerarParticulas(40, 7)]).toEqual([...gerarParticulas(40, 7)]);
    expect([...gerarParticulas(40, 7)]).not.toEqual([...gerarParticulas(40, 8)]);
  });

  it('todo ponto fica atrás do plano do cubo (z ≤ Z_MAXIMO) e dentro da caixa', () => {
    for (const semente of [1, 2, 3, 99, 12345]) {
      for (const [x, y, z] of pontos(gerarParticulas(MAX_PARTICULAS, semente))) {
        expect(z).toBeLessThanOrEqual(Z_MAXIMO);
        expect(z).toBeGreaterThanOrEqual(CAIXA.zMin);
        expect(Math.abs(x)).toBeLessThanOrEqual(CAIXA.x);
        expect(Math.abs(y)).toBeLessThanOrEqual(CAIXA.y);
      }
    }
  });

  it('avancar move os pontos devagar e nunca os traz para a frente do cubo', () => {
    const pos = gerarParticulas(MAX_PARTICULAS, 5);
    const antes = Float32Array.from(pos);
    avancarParticulas(pos, 1 / 30);
    expect([...pos]).not.toEqual([...antes]);
    // 10 minutos simulados a 30 quadros por segundo.
    for (let i = 0; i < 30 * 600; i++) avancarParticulas(pos, 1 / 30);
    for (const [x, y, z] of pontos(pos)) {
      expect(z).toBeLessThanOrEqual(Z_MAXIMO);
      expect(Math.abs(x)).toBeLessThanOrEqual(CAIXA.x);
      expect(Math.abs(y)).toBeLessThanOrEqual(CAIXA.y);
    }
  });

  it('a velocidade é discreta: um segundo desloca cada ponto menos que a caixa inteira', () => {
    const pos = gerarParticulas(MAX_PARTICULAS, 3);
    const antes = Float32Array.from(pos);
    avancarParticulas(pos, 1);
    for (let i = 0; i < pos.length; i += 3) {
      const dy = Math.abs(pos[i + 1]! - antes[i + 1]!);
      // Sem contar a volta ao fundo da caixa.
      if (dy < CAIXA.y) expect(dy).toBeLessThan(1);
    }
  });

  it('dt zero, negativo ou inválido não mexe em nada', () => {
    const pos = gerarParticulas(MAX_PARTICULAS, 5);
    const antes = Float32Array.from(pos);
    for (const dt of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) avancarParticulas(pos, dt);
    expect([...pos]).toEqual([...antes]);
  });

  it('um dt enorme (aba voltou depois de muito tempo) continua dentro da caixa', () => {
    const pos = gerarParticulas(MAX_PARTICULAS, 5);
    avancarParticulas(pos, 3600);
    for (const [x, y, z] of pontos(pos)) {
      expect(z).toBeLessThanOrEqual(Z_MAXIMO);
      expect(Math.abs(x)).toBeLessThanOrEqual(CAIXA.x);
      expect(Math.abs(y)).toBeLessThanOrEqual(CAIXA.y);
    }
  });
});
