import { describe, expect, it } from 'vitest';
import { applyNotation, createSolved, toFacelets, type Cube } from '../engine/cube';
import { Player, type EstadoDoPlayer, type Renderizador } from './player';

/** Palco em que cada giro só termina quando o teste manda: permite testar corridas de verdade. */
class PalcoControlado implements Renderizador {
  pendentes: Array<() => void> = [];
  estados: Cube[] = [];
  setEstado(cube: Cube): void {
    this.estados.push(cube);
  }
  animar(): Promise<void> {
    return new Promise<void>((resolver) => this.pendentes.push(resolver));
  }
  terminarAnimacao(): void {
    this.pendentes.shift()?.();
  }
}

const aguardar = (): Promise<void> => new Promise((resolver) => setTimeout(resolver, 0));
const facelets = (c: Cube): string => toFacelets(c);

function criar(movimentos: string) {
  const palco = new PalcoControlado();
  const avisos: EstadoDoPlayer[] = [];
  const player = new Player(palco, '', movimentos, { reduzirMovimento: false, aoMudar: (e) => avisos.push(e) });
  return { palco, avisos, player };
}

describe('Player: corridas durante a animação (I1, I2)', () => {
  it('"Recomeçar" no meio de um giro deixa tudo no início, sem aplicar o giro antigo', async () => {
    const { player, palco } = criar("R U R' U'");
    const tocando = player.tocar();
    await aguardar();
    expect(palco.pendentes).toHaveLength(1);

    player.recomecar();
    palco.terminarAnimacao();
    await tocando;
    await aguardar();

    expect(player.estado).toMatchObject({ indice: 0, tocando: false, ultimo: null });
    expect(facelets(player.cuboAtual)).toBe(facelets(createSolved()));
    expect(palco.pendentes).toHaveLength(0);
  });

  it('pausar e tocar de novo durante um giro retoma a reprodução até o fim', async () => {
    const { player, palco } = criar("R U R' U'");
    void player.tocar();
    await aguardar();

    player.pausar();
    void player.tocar();
    palco.terminarAnimacao();
    await aguardar();

    expect(player.estado.tocando).toBe(true);
    expect(palco.pendentes).toHaveLength(1);

    for (let i = 0; i < 10 && player.estado.tocando; i++) {
      palco.terminarAnimacao();
      await aguardar();
    }
    expect(player.estado).toMatchObject({ indice: 4, tocando: false });
    expect(facelets(player.cuboAtual)).toBe(facelets(applyNotation(createSolved(), "R U R' U'")));
  });

  it('descartar o player no meio de um giro: nada mais é desenhado nem avisado depois', async () => {
    const { player, palco, avisos } = criar("R U R' U'");
    const tocando = player.tocar();
    await aguardar();
    const desenhosAntes = palco.estados.length;
    const avisosAntes = avisos.length;

    player.descartar();
    palco.terminarAnimacao();
    await tocando;
    await aguardar();

    expect(palco.estados.length).toBe(desenhosAntes);
    expect(avisos.length).toBe(avisosAntes);
    expect(palco.pendentes).toHaveLength(0);
  });

  it('um giro que termina depois de "Recomeçar" não mexe no índice do próximo "Próximo"', async () => {
    const { player, palco } = criar("R U");
    const giro = player.proximo();
    await aguardar();
    player.recomecar();
    palco.terminarAnimacao();
    await giro;

    const outro = player.proximo();
    await aguardar();
    palco.terminarAnimacao();
    await outro;
    expect(player.estado.indice).toBe(1);
    expect(facelets(player.cuboAtual)).toBe(facelets(applyNotation(createSolved(), 'R')));
  });
});
