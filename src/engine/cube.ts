import { FACES, parse, type Face, type Move } from './notation';

/**
 * Modelo único do cubo: 27 cubies, cada um com posição inteira (x, y, z ∈ {-1, 0, 1})
 * e matriz de rotação 3x3 inteira. O mesmo estado alimenta o motor, os testes e o 3D.
 *
 * Eixos: U=+y, D=-y, R=+x, L=-x, F=+z, B=-z. Giro sem apóstrofo = sentido horário
 * olhando para a face. Cores: o adesivo que nasce na face X tem a cor "X".
 */
export type Vec3 = readonly [number, number, number];
export type Mat3 = readonly [number, number, number, number, number, number, number, number, number];

export interface Cubie {
  /** Posição original (onde o cubie está no cubo resolvido). */
  readonly home: Vec3;
  readonly pos: Vec3;
  readonly rot: Mat3;
}

export interface Cube {
  readonly cubies: readonly Cubie[];
}

const IDENTIDADE: Mat3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

// Rotação de +90° (anti-horária olhando de +eixo) em torno de cada eixo.
const ROT_MAIS_90: readonly Mat3[] = [
  [1, 0, 0, 0, 0, -1, 0, 1, 0], // x
  [0, 0, 1, 0, 1, 0, -1, 0, 0], // y
  [0, -1, 0, 1, 0, 0, 0, 0, 1], // z
];

function transpor(m: Mat3): Mat3 {
  return [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
}

// O "+ 0" troca -0 por +0 (em JS, -0 + 0 === +0), para o estado nunca carregar zero negativo.
function multiplicar(a: Mat3, b: Mat3): Mat3 {
  const r: number[] = [];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      r.push(a[i * 3]! * b[j]! + a[i * 3 + 1]! * b[3 + j]! + a[i * 3 + 2]! * b[6 + j]! + 0);
    }
  }
  return r as unknown as Mat3;
}

function aplicar(m: Mat3, v: Vec3): Vec3 {
  return [
    m[0] * v[0] + m[1] * v[1] + m[2] * v[2] + 0,
    m[3] * v[0] + m[4] * v[1] + m[5] * v[2] + 0,
    m[6] * v[0] + m[7] * v[1] + m[8] * v[2] + 0,
  ];
}

interface Giro {
  /** Índice do eixo (0=x, 1=y, 2=z) e sinal da normal da face. */
  readonly eixo: 0 | 1 | 2;
  readonly sinal: 1 | -1;
  /** Matriz de um quarto de volta horário olhando para a face. */
  readonly quarto: Mat3;
}

function giroDaFace(eixo: 0 | 1 | 2, sinal: 1 | -1): Giro {
  const mais90 = ROT_MAIS_90[eixo]!;
  // Horário olhando de fora = -90° em torno da normal. Para normal negativa, -90° em torno
  // de -eixo equivale a +90° em torno de +eixo.
  return { eixo, sinal, quarto: sinal === 1 ? transpor(mais90) : mais90 };
}

const GIROS: Record<Face, Giro> = {
  U: giroDaFace(1, 1),
  D: giroDaFace(1, -1),
  R: giroDaFace(0, 1),
  L: giroDaFace(0, -1),
  F: giroDaFace(2, 1),
  B: giroDaFace(2, -1),
};

export function createSolved(): Cube {
  const cubies: Cubie[] = [];
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        cubies.push({ home: [x, y, z], pos: [x, y, z], rot: IDENTIDADE });
      }
    }
  }
  return { cubies };
}

export function applyMove(cube: Cube, move: Move): Cube {
  const giro = GIROS[move.face];
  return {
    cubies: cube.cubies.map((c) => {
      if (c.pos[giro.eixo] !== giro.sinal) return c;
      let pos = c.pos;
      let rot = c.rot;
      for (let i = 0; i < move.turns; i++) {
        pos = aplicar(giro.quarto, pos);
        rot = multiplicar(giro.quarto, rot);
      }
      return { home: c.home, pos, rot };
    }),
  };
}

export function applyMoves(cube: Cube, moves: readonly Move[]): Cube {
  return moves.reduce(applyMove, cube);
}

/** Atalho: aplica uma sequência escrita em notação. Lança `NotationError` se for inválida. */
export function applyNotation(cube: Cube, texto: string): Cube {
  return applyMoves(cube, parse(texto));
}

// ---- Adesivos (facelets) ------------------------------------------------------------

const LETRA_DA_NORMAL = new Map<string, Face>([
  ['0,1,0', 'U'],
  ['1,0,0', 'R'],
  ['0,0,1', 'F'],
  ['0,-1,0', 'D'],
  ['-1,0,0', 'L'],
  ['0,0,-1', 'B'],
]);

// Para cada face (ordem U R F D L B), a posição e a normal de cada um dos 9 adesivos,
// na ordem de leitura vista de fora (U com F embaixo; D com F em cima).
function layoutDaFace(face: Face): Array<{ pos: Vec3; normal: Vec3 }> {
  const saida: Array<{ pos: Vec3; normal: Vec3 }> = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      switch (face) {
        case 'U': saida.push({ pos: [-1 + c, 1, -1 + r], normal: [0, 1, 0] }); break;
        case 'R': saida.push({ pos: [1, 1 - r, 1 - c], normal: [1, 0, 0] }); break;
        case 'F': saida.push({ pos: [-1 + c, 1 - r, 1], normal: [0, 0, 1] }); break;
        case 'D': saida.push({ pos: [-1 + c, -1, 1 - r], normal: [0, -1, 0] }); break;
        case 'L': saida.push({ pos: [-1, 1 - r, -1 + c], normal: [-1, 0, 0] }); break;
        case 'B': saida.push({ pos: [1 - c, 1 - r, -1], normal: [0, 0, -1] }); break;
      }
    }
  }
  return saida;
}

const LAYOUT = FACES.map((face) => layoutDaFace(face));

/** 54 letras (U R F D L B, 9 por face). Cada letra é a face de origem do adesivo. */
export function toFacelets(cube: Cube): string {
  const mapa = new Map<string, Face>();
  for (const c of cube.cubies) {
    for (let eixo = 0; eixo < 3; eixo++) {
      const lado = c.home[eixo]!;
      if (lado === 0) continue;
      const normalOriginal: [number, number, number] = [0, 0, 0];
      normalOriginal[eixo] = lado;
      const letra = LETRA_DA_NORMAL.get(normalOriginal.join(','))!;
      const normalAtual = aplicar(c.rot, normalOriginal);
      mapa.set(`${c.pos.join(',')}|${normalAtual.join(',')}`, letra);
    }
  }
  let saida = '';
  for (const face of LAYOUT) {
    for (const { pos, normal } of face) {
      saida += mapa.get(`${pos.join(',')}|${normal.join(',')}`) ?? '?';
    }
  }
  return saida;
}

const RESOLVIDO = toFacelets(createSolved());

export function isSolved(cube: Cube): boolean {
  return toFacelets(cube) === RESOLVIDO;
}
