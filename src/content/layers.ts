import { formatMoves, invert, parse } from '../engine/notation';
import {
  ADESIVOS_DOS_CANTOS_DO_TOPO,
  ADESIVOS_LATERAIS_DAS_ARESTAS_DO_TOPO,
  ADESIVOS_LATERAIS_DOS_CANTOS_DO_TOPO,
  ARESTA_DF,
  ARESTA_FL_DO_MEIO,
  ARESTA_FR_DO_MEIO,
  CANTO_DFR,
  CRUZ_BASE,
  CRUZ_DO_TOPO,
  DUAS_CAMADAS,
  FACE_DO_TOPO,
  OUTRAS_ARESTAS_DA_CRUZ,
  PRIMEIRA_CAMADA,
  TUDO,
  resolvidos,
  resolvidosExceto,
  type Predicado,
} from './predicados';

/**
 * Um passo de demonstração. O cubo 3D parte do cubo resolvido, aplica `preparo` (instantâneo,
 * monta o caso) e depois anima `movimentos`. Os testes provam que `movimentos` leva o caso de
 * `!verifica` a `verifica`, sem estragar o que `invariante` protege.
 */
export interface Passo {
  readonly texto: string;
  readonly preparo: string;
  readonly movimentos: string;
  /** Quantas vezes o algoritmo se repete em `movimentos`, quando é repetido. */
  readonly repeticoes?: number;
  readonly verifica: Predicado;
  readonly invariante: Predicado;
}

export interface Licao {
  readonly id: string;
  readonly trilha: 'camadas';
  readonly numero: number;
  readonly titulo: string;
  readonly objetivo: string;
  readonly passos: readonly Passo[];
  /** Verdadeiro quando o objetivo da lição está atingido no cubo inteiro. */
  readonly meta: Predicado;
}

const repetir = (alg: string, vezes: number): string => Array(vezes).fill(alg).join(' ');
const inverso = (alg: string): string => formatMoves(invert(parse(alg)));

// Algoritmos (notação padrão). O teste decide se funcionam; ver layers.test.ts.
const CANTO_DA_BASE = "R U R' U'";
const SEGUNDA_CAMADA_DIREITA = "U R U' R' U' F' U F";
const SEGUNDA_CAMADA_ESQUERDA = "U' L' U L U F U' F'";
const CRUZ_AMARELA = "F R U R' U' F'";
const ORIENTAR_CANTOS = "R U R' U R U2 R'";
// Ciclo de 3 cantos que NÃO gira nenhum canto (medido no motor: só 6 adesivos laterais mudam).
// O clássico "U R U' L' U R' U' L" torce 3 cantos e desfaria a lição 5; por isso não é usado.
const POSICIONAR_CANTOS = "R' F R' B2 R F' R' B2 R2";
const POSICIONAR_ARESTAS = "R U' R U R U R U' R' U' R2";

export const LICOES_CAMADAS: readonly Licao[] = [
  {
    id: 'camadas-1-cruz-branca',
    trilha: 'camadas',
    numero: 1,
    titulo: 'Cruz branca embaixo',
    objetivo:
      'Monte uma cruz branca na face de baixo. A cor do lado de cada peça da cruz precisa combinar com o centro da face ao lado.',
    passos: [
      {
        texto:
          'A peça branca está em cima e a outra cor combina com o centro da frente? Gire a face da frente duas vezes e a peça desce.',
        preparo: 'F2',
        movimentos: 'F2',
        verifica: resolvidos(ARESTA_DF),
        invariante: resolvidos(OUTRAS_ARESTAS_DA_CRUZ),
      },
      {
        texto:
          'A peça branca está na lateral, no meio do cubo? Gire a face da frente para a direita (sentido horário) e ela desce.',
        preparo: "F'",
        movimentos: 'F',
        verifica: resolvidos(ARESTA_DF),
        invariante: resolvidos(OUTRAS_ARESTAS_DA_CRUZ),
      },
    ],
    meta: resolvidos(CRUZ_BASE),
  },
  {
    id: 'camadas-2-cantos-brancos',
    trilha: 'camadas',
    numero: 2,
    titulo: 'Cantos brancos: primeira camada completa',
    objetivo:
      'Encaixe os quatro cantos brancos. Leve o canto para cima do lugar dele, na frente e à direita, e repita o movimento até o branco ficar para baixo.',
    // Casos achados por busca: canto no topo (frente e direita) com a cruz já pronta, em cada uma
    // das 3 orientações possíveis. O teste prova que o canto só encaixa na repetição indicada.
    passos: [
      { preparo: "R U' R'", vezes: 1 },
      { preparo: 'R U F R F\' R\'', vezes: 3 },
      { preparo: "R U R' U'", vezes: 5 },
    ].map(({ preparo, vezes }) => ({
      texto: `Repita o movimento (${CANTO_DA_BASE}) até o branco ficar para baixo. Neste exemplo, são ${vezes} ${vezes === 1 ? 'repetição' : 'repetições'}.`,
      preparo,
      movimentos: repetir(CANTO_DA_BASE, vezes),
      repeticoes: vezes,
      verifica: resolvidos(CANTO_DFR),
      invariante: resolvidos(CRUZ_BASE),
    })),
    meta: resolvidos(PRIMEIRA_CAMADA),
  },
  {
    id: 'camadas-3-segunda-camada',
    trilha: 'camadas',
    numero: 3,
    titulo: 'Segunda camada',
    objetivo:
      'Complete o meio do cubo. Traga a peça sem amarelo, que está em cima, para a frente do centro da mesma cor e use o movimento da direita ou da esquerda.',
    passos: [
      {
        texto: `Peça que precisa ir para a direita: ${SEGUNDA_CAMADA_DIREITA}.`,
        preparo: inverso(SEGUNDA_CAMADA_DIREITA),
        movimentos: SEGUNDA_CAMADA_DIREITA,
        verifica: resolvidos(ARESTA_FR_DO_MEIO),
        invariante: resolvidos(PRIMEIRA_CAMADA),
      },
      {
        texto: `Peça que precisa ir para a esquerda: ${SEGUNDA_CAMADA_ESQUERDA}.`,
        preparo: inverso(SEGUNDA_CAMADA_ESQUERDA),
        movimentos: SEGUNDA_CAMADA_ESQUERDA,
        verifica: resolvidos(ARESTA_FL_DO_MEIO),
        invariante: resolvidos(PRIMEIRA_CAMADA),
      },
    ],
    meta: resolvidos(DUAS_CAMADAS),
  },
  {
    id: 'camadas-4-cruz-amarela',
    trilha: 'camadas',
    numero: 4,
    titulo: 'Cruz amarela em cima',
    objetivo:
      'Forme uma cruz amarela na face de cima. Se a peça estiver sozinha, em L ou em linha, o mesmo movimento ajuda; repita se precisar.',
    passos: [1, 2].map((vezes) => ({
      texto: `Faça o movimento (${CRUZ_AMARELA})${vezes === 1 ? '.' : ' duas vezes seguidas.'}`,
      preparo: inverso(repetir(CRUZ_AMARELA, vezes)),
      movimentos: repetir(CRUZ_AMARELA, vezes),
      repeticoes: vezes,
      verifica: resolvidos(CRUZ_DO_TOPO),
      invariante: resolvidos(DUAS_CAMADAS),
    })),
    meta: resolvidos(CRUZ_DO_TOPO),
  },
  {
    id: 'camadas-5-face-amarela',
    trilha: 'camadas',
    numero: 5,
    titulo: 'Face amarela completa',
    objetivo:
      'Vire os cantos de cima até a face inteira ficar amarela. Segure o cubo com um canto amarelo na frente, à esquerda, e repita o movimento.',
    passos: [1, 2].map((vezes) => ({
      texto: `Faça o movimento (${ORIENTAR_CANTOS})${vezes === 1 ? '.' : ' duas vezes seguidas.'}`,
      preparo: inverso(repetir(ORIENTAR_CANTOS, vezes)),
      movimentos: repetir(ORIENTAR_CANTOS, vezes),
      repeticoes: vezes,
      verifica: resolvidos(FACE_DO_TOPO),
      invariante: resolvidos(DUAS_CAMADAS),
    })),
    meta: resolvidos(FACE_DO_TOPO),
  },
  {
    id: 'camadas-6-cantos-no-lugar',
    trilha: 'camadas',
    numero: 6,
    titulo: 'Cantos no lugar certo',
    objetivo:
      'Troque de lugar os três cantos de cima até as cores do lado combinarem com os centros. A face amarela continua completa.',
    passos: [
      {
        texto: `Procure um canto de cima que já está no lugar certo (as cores do lado combinam com os centros). Segure o cubo com ele na frente, à esquerda, em cima, e faça o movimento (${POSICIONAR_CANTOS}). Ele troca de lugar os outros três cantos e não gira nenhum. Se nenhum canto estiver certo, gire só a camada de cima (U) até algum canto combinar; se mesmo assim nenhum combinar, faça o movimento uma vez e procure de novo.`,
        preparo: inverso(POSICIONAR_CANTOS),
        movimentos: POSICIONAR_CANTOS,
        verifica: resolvidos(ADESIVOS_DOS_CANTOS_DO_TOPO),
        // Só os adesivos laterais dos cantos podem estar fora do lugar: a face de cima inteira tem de estar certa.
        invariante: resolvidosExceto(ADESIVOS_LATERAIS_DOS_CANTOS_DO_TOPO),
      },
    ],
    meta: resolvidos(ADESIVOS_DOS_CANTOS_DO_TOPO),
  },
  {
    id: 'camadas-7-arestas-no-lugar',
    trilha: 'camadas',
    numero: 7,
    titulo: 'Arestas no lugar certo: cubo resolvido',
    objetivo:
      'Troque de lugar as três peças do meio de cima. Se ainda sobrar uma peça errada, é só repetir. Depois disso, o cubo está resolvido.',
    passos: [
      {
        texto: `Faça o movimento (${POSICIONAR_ARESTAS}). Ele troca três peças do meio de lugar e deixa o resto como está.`,
        preparo: inverso(POSICIONAR_ARESTAS),
        movimentos: POSICIONAR_ARESTAS,
        verifica: resolvidos(TUDO),
        // Só os adesivos laterais das arestas podem estar fora do lugar: a face de cima inteira tem de estar certa.
        invariante: resolvidosExceto(ADESIVOS_LATERAIS_DAS_ARESTAS_DO_TOPO),
      },
    ],
    meta: resolvidos(TUDO),
  },
];
