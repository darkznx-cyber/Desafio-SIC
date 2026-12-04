import { describe, expect, it } from 'vitest';
import { applyMoves, applyNotation, createSolved, isSolved, toFacelets } from './cube';
import { FACES, invert, parse } from './notation';

const RESOLVIDO = 'UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB';

/** Gerador pseudoaleatório com semente fixa, para testes reprodutíveis. */
function mulberry32(semente: number): () => number {
  let a = semente;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function embaralhamento(semente: number, tamanho: number): string {
  const aleatorio = mulberry32(semente);
  const sufixos = ['', "'", '2'];
  const lances: string[] = [];
  for (let i = 0; i < tamanho; i++) {
    const face = FACES[Math.floor(aleatorio() * FACES.length)];
    const sufixo = sufixos[Math.floor(aleatorio() * sufixos.length)];
    lances.push(`${face}${sufixo}`);
  }
  return lances.join(' ');
}

describe('cubo resolvido', () => {
  it('um cubo novo está resolvido e tem os 54 adesivos esperados', () => {
    const cubo = createSolved();
    expect(isSolved(cubo)).toBe(true);
    expect(toFacelets(cubo)).toBe(RESOLVIDO);
    expect(cubo.cubies).toHaveLength(27);
  });
});

describe('convenção dos movimentos (fatos conhecidos)', () => {
  it('R leva a coluna direita da frente para cima', () => {
    expect(toFacelets(applyNotation(createSolved(), 'R'))).toBe(
      'UUFUUFUUF' + 'RRRRRRRRR' + 'FFDFFDFFD' + 'DDBDDBDDB' + 'LLLLLLLLL' + 'UBBUBBUBB',
    );
  });

  it('U leva a fileira de cima da frente para a esquerda', () => {
    expect(toFacelets(applyNotation(createSolved(), 'U'))).toBe(
      'UUUUUUUUU' + 'BBBRRRRRR' + 'RRRFFFFFF' + 'DDDDDDDDD' + 'FFFLLLLLL' + 'LLLBBBBBB',
    );
  });

  it('F leva a fileira de baixo da face de cima para a coluna esquerda da face direita', () => {
    const f = toFacelets(applyNotation(createSolved(), 'F'));
    // Face R, coluna da esquerda (índices 0, 3, 6 da face), recebe os adesivos de cima (U).
    const faceR = f.slice(9, 18);
    expect([faceR[0], faceR[3], faceR[6]]).toEqual(['U', 'U', 'U']);
  });
});

describe('propriedades do grupo do cubo', () => {
  it.each(FACES)('quatro giros iguais de %s voltam ao início', (face) => {
    expect(isSolved(applyNotation(createSolved(), `${face} ${face} ${face} ${face}`))).toBe(true);
  });

  it.each(FACES)('%s seguido do inverso é identidade', (face) => {
    expect(isSolved(applyNotation(createSolved(), `${face} ${face}'`))).toBe(true);
  });

  it.each(FACES)('%s2 é igual a dois giros de %s', (face) => {
    const duplo = toFacelets(applyNotation(createSolved(), `${face}2`));
    const dois = toFacelets(applyNotation(createSolved(), `${face} ${face}`));
    expect(duplo).toBe(dois);
  });

  it("(R U R' U') repetido 6 vezes é identidade, mas 5 vezes não", () => {
    expect(isSolved(applyNotation(createSolved(), "R U R' U' ".repeat(6)))).toBe(true);
    expect(isSolved(applyNotation(createSolved(), "R U R' U' ".repeat(5)))).toBe(false);
  });

  it('(R U) repetido 105 vezes é identidade, mas 104 vezes não', () => {
    expect(isSolved(applyNotation(createSolved(), 'R U '.repeat(105)))).toBe(true);
    expect(isSolved(applyNotation(createSolved(), 'R U '.repeat(104)))).toBe(false);
  });

  it('um embaralhamento fixo deixa o cubo não resolvido e a sequência inversa o resolve', () => {
    const embaralho = parse(embaralhamento(42, 25));
    const embaralhado = applyMoves(createSolved(), embaralho);
    expect(isSolved(embaralhado)).toBe(false);
    expect(isSolved(applyMoves(embaralhado, invert(embaralho)))).toBe(true);
  });

  it.each([1, 2, 3, 4, 5])(
    'embaralhamento %i mantém 9 adesivos de cada cor e os centros fixos',
    (semente) => {
      const f = toFacelets(applyNotation(createSolved(), embaralhamento(semente, 40)));
      for (const cor of FACES) {
        expect(f.split(cor).length - 1).toBe(9);
      }
      // Centro de cada face (índice 4 de cada bloco de 9) nunca muda.
      expect([4, 13, 22, 31, 40, 49].map((i) => f[i]).join('')).toBe('URFDLB');
    },
  );

  it('o estado nunca carrega zero negativo (-0) em posições nem rotações', () => {
    const cubo = applyNotation(createSolved(), embaralhamento(7, 60));
    for (const c of cubo.cubies) {
      for (const n of [...c.pos, ...c.rot]) expect(Object.is(n, -0)).toBe(false);
    }
  });

  it('não altera o cubo original (imutabilidade)', () => {
    const original = createSolved();
    applyNotation(original, 'R U F');
    expect(isSolved(original)).toBe(true);
  });
});
