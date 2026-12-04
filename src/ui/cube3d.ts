import type * as THREE from 'three';
import { COR_DA_FACE, faceDaNormal } from '../content/colors';
import type { Cube, Cubie } from '../engine/cube';
import type { Move } from '../engine/notation';
import { dadosDoMovimento, easeInOut, indicesDaCamada } from './animacao';
import type { Renderizador } from './player';
import { aplicarTransform, transformsDoEstado } from './transform3d';

type Tres = typeof THREE;

function webglDisponivel(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

const NOMES_DE_EIXO = ['x', 'y', 'z'] as const;
const LIMITE_DE_INCLINACAO = 1.4;

/**
 * Cubo 3D. Cada um dos 27 cubies é um mesh cuja posição e rotação vêm direto do estado do
 * motor, então o que se vê é sempre o estado do motor. O Three.js só é baixado quando a
 * primeira lição abre (import dinâmico), e sem WebGL `criar` devolve null.
 */
export class Cubo3D implements Renderizador {
  private readonly cena: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly raiz: THREE.Group;
  private readonly cubies: THREE.Group[] = [];
  private readonly descartaveis: Array<{ dispose(): void }> = [];
  private readonly observador: ResizeObserver;
  private readonly sinal = new AbortController();
  private estado: Cube | null = null;
  /** Encerra o giro em andamento (se houver) devolvendo os cubies à cena. */
  private cancelarGiro: (() => void) | null = null;
  private guinada = -0.6;
  private inclinacao = 0.5;
  private destruido = false;

  static async criar(host: HTMLElement): Promise<Cubo3D | null> {
    if (!webglDisponivel()) return null;
    const T = await import('three');
    let renderizador: THREE.WebGLRenderer;
    try {
      renderizador = new T.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return null;
    }
    return new Cubo3D(T, host, renderizador);
  }

  private constructor(
    private readonly T: Tres,
    private readonly host: HTMLElement,
    private readonly renderizador: THREE.WebGLRenderer,
  ) {
    this.cena = new T.Scene();
    this.camera = new T.PerspectiveCamera(35, 1, 0.1, 100);
    this.camera.position.set(0, 0, 10.5);
    this.raiz = new T.Group();
    this.raiz.rotation.order = 'YXZ';
    this.cena.add(this.raiz);
    this.montarCubies();
    this.aplicarVisao();

    const canvas = renderizador.domElement;
    renderizador.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    canvas.style.touchAction = 'none';
    canvas.setAttribute('aria-hidden', 'true');
    host.append(canvas);
    this.ligarControles(canvas);

    this.observador = new ResizeObserver(() => this.ajustarTamanho());
    this.observador.observe(host);
    this.ajustarTamanho();
  }

  private montarCubies(): void {
    const T = this.T;
    const corpo = new T.BoxGeometry(0.96, 0.96, 0.96);
    const adesivo = new T.PlaneGeometry(0.8, 0.8);
    const materialDoCorpo = new T.MeshBasicMaterial({ color: 0x161616 });
    this.descartaveis.push(corpo, adesivo, materialDoCorpo);
    const materiais = new Map<string, THREE.MeshBasicMaterial>();
    const materialDaCor = (cor: string): THREE.MeshBasicMaterial => {
      let m = materiais.get(cor);
      if (!m) {
        m = new T.MeshBasicMaterial({ color: cor });
        materiais.set(cor, m);
        this.descartaveis.push(m);
      }
      return m;
    };

    const origem: Cubie[] = [];
    for (let x = -1; x <= 1; x++)
      for (let y = -1; y <= 1; y++)
        for (let z = -1; z <= 1; z++) origem.push({ home: [x, y, z], pos: [x, y, z], rot: [1, 0, 0, 0, 1, 0, 0, 0, 1] });

    for (const c of origem) {
      const grupo = new T.Group();
      grupo.add(new T.Mesh(corpo, materialDoCorpo));
      for (let eixo = 0; eixo < 3; eixo++) {
        const lado = c.home[eixo]!;
        if (lado === 0) continue;
        const normal: [number, number, number] = [0, 0, 0];
        normal[eixo] = lado;
        const placa = new T.Mesh(adesivo, materialDaCor(COR_DA_FACE[faceDaNormal(normal)]));
        const n = new T.Vector3(...normal);
        placa.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), n);
        placa.position.copy(n).multiplyScalar(0.483);
        grupo.add(placa);
      }
      this.cubies.push(grupo);
      this.raiz.add(grupo);
    }
  }

  setEstado(cube: Cube): void {
    if (this.destruido) return;
    // Um giro em andamento deixa cubies presos ao pivô; encerra antes de reposicionar.
    this.cancelarGiro?.();
    this.estado = cube;
    transformsDoEstado(cube).forEach((t, i) => aplicarTransform(this.T, this.cubies[i]!, t));
    this.desenhar();
  }

  async animar(move: Move, ms: number): Promise<void> {
    if (this.destruido || !this.estado || ms <= 0) return;
    const { eixo, angulo } = dadosDoMovimento(move);
    const camada = indicesDaCamada(this.estado, move).map((i) => this.cubies[i]!);
    const pivo = new this.T.Group();
    this.raiz.add(pivo);
    camada.forEach((g) => pivo.attach(g));

    let encerrado = false;
    const encerrar = (): void => {
      if (encerrado) return;
      encerrado = true;
      camada.forEach((g) => this.raiz.attach(g));
      this.raiz.remove(pivo);
      this.cancelarGiro = null;
    };

    await new Promise<void>((resolver) => {
      this.cancelarGiro = () => {
        encerrar();
        resolver();
      };
      const inicio = performance.now();
      const passo = (agora: number): void => {
        if (encerrado || this.destruido) return resolver();
        const t = Math.min(1, (agora - inicio) / ms);
        pivo.rotation[NOMES_DE_EIXO[eixo]] = angulo * easeInOut(t);
        this.desenhar();
        if (t < 1) requestAnimationFrame(passo);
        else resolver();
      };
      requestAnimationFrame(passo);
    });
    encerrar();
  }

  private aplicarVisao(): void {
    this.raiz.rotation.set(this.inclinacao, this.guinada, 0);
  }

  girarVisao(dGuinada: number, dInclinacao: number): void {
    this.guinada += dGuinada;
    this.inclinacao = Math.max(-LIMITE_DE_INCLINACAO, Math.min(LIMITE_DE_INCLINACAO, this.inclinacao + dInclinacao));
    this.aplicarVisao();
    this.desenhar();
  }

  private ligarControles(canvas: HTMLCanvasElement): void {
    const opcoes = { signal: this.sinal.signal };
    let arrastando = false;
    let ultimoX = 0;
    let ultimoY = 0;
    canvas.addEventListener('pointerdown', (e) => {
      arrastando = true;
      ultimoX = e.clientX;
      ultimoY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    }, opcoes);
    canvas.addEventListener('pointermove', (e) => {
      if (!arrastando) return;
      this.girarVisao((e.clientX - ultimoX) * 0.01, (e.clientY - ultimoY) * 0.01);
      ultimoX = e.clientX;
      ultimoY = e.clientY;
    }, opcoes);
    const soltar = (): void => {
      arrastando = false;
    };
    canvas.addEventListener('pointerup', soltar, opcoes);
    canvas.addEventListener('pointercancel', soltar, opcoes);

    this.host.tabIndex = 0;
    this.host.addEventListener('keydown', (e) => {
      const passo = 0.15;
      const mapa: Record<string, [number, number]> = {
        ArrowLeft: [-passo, 0],
        ArrowRight: [passo, 0],
        ArrowUp: [0, -passo],
        ArrowDown: [0, passo],
      };
      const delta = mapa[e.key];
      if (!delta) return;
      e.preventDefault();
      this.girarVisao(delta[0], delta[1]);
    }, opcoes);
  }

  private ajustarTamanho(): void {
    const w = this.host.clientWidth;
    const h = this.host.clientHeight;
    if (w === 0 || h === 0) return;
    this.renderizador.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.desenhar();
  }

  private desenhar(): void {
    if (this.destruido) return;
    this.renderizador.render(this.cena, this.camera);
  }

  destruir(): void {
    if (this.destruido) return;
    this.destruido = true;
    this.sinal.abort();
    this.observador.disconnect();
    this.descartaveis.forEach((d) => d.dispose());
    this.renderizador.forceContextLoss();
    this.renderizador.dispose();
    this.renderizador.domElement.remove();
  }
}
