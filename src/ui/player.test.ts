import { describe, expect, it } from 'vitest';
import { LICOES_CAMADAS } from '../content/layers';
import { applyNotation, createSolved, toFacelets, type Cube } from '../engine/cube';
import type { Move } from '../engine/notation';
import { Player, type EstadoDoPlayer, type Renderizador } from './player';

class PalcoFalso implements Renderizador {
  estados: Cube[] = [];
  giros: Array<{ move: Move; ms: number }> = [];
  setEstado(cube: Cube): void {
    this.estados.push(cube);
  }
  animar(move: Move, ms: number): Promise<void> {
    this.giros.push({ move, ms });
    return Promise.resolve();
  }
}

function criar(preparo: string, movimentos: string, reduzir = false) {
  const palco = new PalcoFalso();
  const avisos: EstadoDoPlayer[] = [];
  const player = new Player(palco, preparo, movimentos, {
    reduzirMovimento: reduzir,
    aoMudar: (e) => avisos.push(e),
  });
  return { palco, avisos, player };
}

const facelets = (c: Cube): string => toFacelets(c);

describe('Player', () => {
  it('começa no preparo, sem movimentos feitos', () => {
    const { player } = criar('R U', "R U R' U'");
    expect(player.estado).toMatchObject({ indice: 0, total: 4, tocando: false });
    expect(facelets(player.cuboAtual)).toBe(facelets(applyNotation(createSolved(), 'R U')));
  });

  it('proximo avança um movimento e o estado acompanha o motor', async () => {
    const { player } = criar('', "R U R' U'");
    await player.proximo();
    expect(player.estado.indice).toBe(1);
    expect(facelets(player.cuboAtual)).toBe(facelets(applyNotation(createSolved(), 'R')));
  });

  it('voltar desfaz o último movimento', async () => {
    const { player } = criar('', "R U R' U'");
    await player.proximo();
    await player.proximo();
    await player.voltar();
    expect(player.estado).toMatchObject({ indice: 1, desfeito: true });
    expect(facelets(player.cuboAtual)).toBe(facelets(applyNotation(createSolved(), 'R')));
  });

  it('voltar no início não faz nada', async () => {
    const { player, palco } = criar('', 'R');
    await player.voltar();
    expect(player.estado.indice).toBe(0);
    expect(palco.giros).toHaveLength(0);
  });

  it('tocar vai até o fim e para', async () => {
    const { player } = criar('', "R U R' U'");
    await player.tocar();
    expect(player.estado).toMatchObject({ indice: 4, tocando: false });
    expect(facelets(player.cuboAtual)).toBe(facelets(applyNotation(createSolved(), "R U R' U'")));
  });

  it('tocar de novo no fim recomeça do início', async () => {
    const { player } = criar('', 'R U');
    await player.tocar();
    await player.tocar();
    expect(player.estado.indice).toBe(2);
  });

  it('pausar interrompe a reprodução depois do movimento atual', async () => {
    const { player, palco } = criar('', "R U R' U' R U");
    const tocando = player.tocar();
    player.pausar();
    await tocando;
    expect(player.estado.tocando).toBe(false);
    expect(player.estado.indice).toBeLessThan(6);
    expect(palco.giros.length).toBe(player.estado.indice);
  });

  it('recomeçar volta ao estado do preparo', async () => {
    const { player } = criar('F', 'R U');
    await player.tocar();
    player.recomecar();
    expect(player.estado).toMatchObject({ indice: 0, ultimo: null });
    expect(facelets(player.cuboAtual)).toBe(facelets(applyNotation(createSolved(), 'F')));
  });

  it('a velocidade muda a duração e movimento reduzido zera a duração', async () => {
    const normal = criar('', 'R');
    await normal.player.proximo();
    normal.player.velocidade = 2;
    const rapido = criar('', 'R');
    rapido.player.velocidade = 2;
    await rapido.player.proximo();
    expect(rapido.palco.giros[0]!.ms).toBeLessThan(normal.palco.giros[0]!.ms);

    const reduzido = criar('', 'R', true);
    await reduzido.player.proximo();
    expect(reduzido.palco.giros[0]!.ms).toBe(0);
  });

  it('rejeita notação inválida no construtor', () => {
    expect(() => criar('', 'R Q')).toThrow();
  });

  it('para cada passo das lições, tocar até o fim chega ao estado "feito" (o mesmo que o 3D mostra)', async () => {
    for (const licao of LICOES_CAMADAS) {
      for (const passo of licao.passos) {
        const { player } = criar(passo.preparo, passo.movimentos);
        await player.tocar();
        expect(passo.verifica(facelets(player.cuboAtual))).toBe(true);
      }
    }
  });
});
