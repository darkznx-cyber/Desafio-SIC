import { applyMove, applyNotation, createSolved, type Cube } from '../engine/cube';
import { invertMove, parse, type Move } from '../engine/notation';

/** O que o Player precisa de um "palco": desenhar um estado e animar um giro. */
export interface Renderizador {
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

  private avisar(): void {
    this.opcoes.aoMudar(this.estado);
  }

  private duracao(): number {
    return this.opcoes.reduzirMovimento ? 0 : DURACAO_BASE_MS / this.velocidade;
  }

  private async executar(move: Move, desfazendo: boolean): Promise<void> {
    await this.palco.animar(move, this.duracao());
    this.cubo = applyMove(this.cubo, move);
    this.palco.setEstado(this.cubo);
    this.ultimo = move;
    this.desfeito = desfazendo;
  }

  async proximo(): Promise<void> {
    if (this.ocupado || this.indice >= this.movimentos.length) return;
    this.ocupado = true;
    try {
      await this.executar(this.movimentos[this.indice]!, false);
      this.indice++;
    } finally {
      this.ocupado = false;
    }
    this.avisar();
  }

  async voltar(): Promise<void> {
    if (this.ocupado || this.indice === 0) return;
    this.tocando = false;
    this.ocupado = true;
    try {
      await this.executar(invertMove(this.movimentos[this.indice - 1]!), true);
      this.indice--;
    } finally {
      this.ocupado = false;
    }
    this.avisar();
  }

  async tocar(): Promise<void> {
    if (this.tocando) return;
    if (this.indice >= this.movimentos.length) this.recomecar();
    this.tocando = true;
    this.avisar();
    while (this.tocando && this.indice < this.movimentos.length) {
      await this.proximo();
      if (this.ocupado) break; // outra ação assumiu
    }
    this.tocando = false;
    this.avisar();
  }

  pausar(): void {
    if (!this.tocando) return;
    this.tocando = false;
    this.avisar();
  }

  recomecar(): void {
    this.tocando = false;
    this.cubo = this.inicial;
    this.indice = 0;
    this.ultimo = null;
    this.desfeito = false;
    this.palco.setEstado(this.cubo);
    this.avisar();
  }

  /** Estado do cubo agora (para testes e verificação). */
  get cuboAtual(): Cube {
    return this.cubo;
  }
}
