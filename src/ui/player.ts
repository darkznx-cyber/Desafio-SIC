import { applyMove, applyNotation, createSolved, type Cube } from '../engine/cube';
import { invertMove, parse, type Move } from '../engine/notation';

/** O que o Player precisa de um "palco": desenhar um estado e animar um giro. */
export interface Renderizador {
  /** Desenha o estado. Se houver um giro em andamento, o palco deve encerrá-lo antes. */
  setEstado(cube: Cube): void;
  animar(move: Move, ms: number): Promise<void>;
}

export interface EstadoDoPlayer {
  /** Quantos movimentos já foram feitos (0 = início). */
  readonly indice: number;
  readonly total: number;
  readonly tocando: boolean;
  /** Último movimento feito ou desfeito, para descrever em voz/texto. */
  readonly ultimo: Move | null;
  readonly desfeito: boolean;
}

export interface OpcoesDoPlayer {
  readonly reduzirMovimento: boolean;
  readonly aoMudar: (estado: EstadoDoPlayer) => void;
}

const DURACAO_BASE_MS = 480;
export const VELOCIDADES = [0.5, 1, 2] as const;

/**
 * Controla a demonstração de um passo: parte do cubo resolvido, aplica o preparo de uma vez
 * e deixa tocar, pausar, avançar, voltar e recomeçar os movimentos.
 *
 * Concorrência: um giro leva tempo (é assíncrono). Cada ação que invalida o giro em andamento
 * (recomeçar, descartar) troca a `geracao`; quando o giro termina, se a geração mudou, ele é
 * ignorado e nada é aplicado nem avisado. Assim um giro "atrasado" nunca estraga o estado novo.
 */
export class Player {
  private readonly movimentos: readonly Move[];
  private readonly inicial: Cube;
  private cubo: Cube;
  private indice = 0;
  private tocando = false;
  private ocupado = false;
  private ultimo: Move | null = null;
  private desfeito = false;
  private geracao = 0;
  private descartado = false;
  private laco: Promise<void> | null = null;
  velocidade = 1;

  constructor(
    private readonly palco: Renderizador,
    preparo: string,
    movimentos: string,
    private readonly opcoes: OpcoesDoPlayer,
  ) {
    this.movimentos = parse(movimentos);
    this.inicial = applyNotation(createSolved(), preparo);
    this.cubo = this.inicial;
    this.palco.setEstado(this.cubo);
    this.avisar();
  }

  get estado(): EstadoDoPlayer {
    return {
      indice: this.indice,
      total: this.movimentos.length,
      tocando: this.tocando,
      ultimo: this.ultimo,
      desfeito: this.desfeito,
    };
  }

  /** Estado do cubo agora (para testes e verificação). */
  get cuboAtual(): Cube {
    return this.cubo;
  }

  private avisar(): void {
    if (this.descartado) return;
    this.opcoes.aoMudar(this.estado);
  }

  private duracao(): number {
    return this.opcoes.reduzirMovimento ? 0 : DURACAO_BASE_MS / this.velocidade;
  }

  /** Faz um giro. Devolve falso se ele foi invalidado (recomeçar/descartar) enquanto animava. */
  private async executar(move: Move, desfazendo: boolean): Promise<boolean> {
    const geracao = this.geracao;
    await this.palco.animar(move, this.duracao());
    if (geracao !== this.geracao || this.descartado) return false;
    this.cubo = applyMove(this.cubo, move);
    this.palco.setEstado(this.cubo);
    this.ultimo = move;
    this.desfeito = desfazendo;
    return true;
  }

  /** Avança um movimento. Devolve verdadeiro se avançou. */
  async proximo(): Promise<boolean> {
    if (this.descartado || this.ocupado || this.indice >= this.movimentos.length) return false;
    this.ocupado = true;
    let avancou: boolean;
    try {
      avancou = await this.executar(this.movimentos[this.indice]!, false);
      if (avancou) this.indice++;
    } finally {
      this.ocupado = false;
    }
    if (avancou) this.avisar();
    return avancou;
  }

  async voltar(): Promise<void> {
    if (this.descartado || this.ocupado || this.indice === 0) return;
    this.tocando = false;
    this.ocupado = true;
    let desfez: boolean;
    try {
      desfez = await this.executar(invertMove(this.movimentos[this.indice - 1]!), true);
      if (desfez) this.indice--;
    } finally {
      this.ocupado = false;
    }
    if (desfez) this.avisar();
  }

  tocar(): Promise<void> {
    if (this.descartado) return Promise.resolve();
    if (this.tocando) return this.laco ?? Promise.resolve();
    if (this.indice >= this.movimentos.length && !this.laco) this.recomecar();
    this.tocando = true;
    this.avisar();
    // Se um laço ainda está terminando o giro atual (o usuário pausou e tocou logo em seguida),
    // ele só retoma: não se cria um segundo laço.
    this.laco ??= this.rodar();
    return this.laco;
  }

  private async rodar(): Promise<void> {
    try {
      while (this.tocando && !this.descartado && this.indice < this.movimentos.length) {
        if (!(await this.proximo())) break;
      }
    } finally {
      this.laco = null;
    }
    if (this.descartado) return;
    this.tocando = false;
    this.avisar();
  }

  pausar(): void {
    if (!this.tocando) return;
    this.tocando = false;
    this.avisar();
  }

  recomecar(): void {
    this.geracao++;
    this.tocando = false;
    this.cubo = this.inicial;
    this.indice = 0;
    this.ultimo = null;
    this.desfeito = false;
    this.palco.setEstado(this.cubo);
    this.avisar();
  }

  /** Encerra o player: giros em andamento são ignorados e nada mais é desenhado nem avisado. */
  descartar(): void {
    this.descartado = true;
    this.tocando = false;
    this.geracao++;
  }
}
