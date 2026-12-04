import type { Licao, Passo } from '../content/layers';
import type { Cube } from '../engine/cube';
import { formatMove, parse, type Move } from '../engine/notation';
import { el } from './dom';
import { descreverMovimento } from './descricao';
import { Player, VELOCIDADES, type EstadoDoPlayer, type Renderizador } from './player';
import type { Progresso } from './progress';

export interface OpcoesDaLicao {
  readonly licao: Licao;
  readonly todas: readonly Licao[];
  readonly progresso: Progresso;
}

/** Repassa ao cubo 3D quando ele existir; antes (ou sem WebGL) só guarda o último estado. */
class PalcoProxy implements Renderizador {
  private destino: Renderizador | null = null;
  private ultimo: Cube | null = null;
  setEstado(cube: Cube): void {
    this.ultimo = cube;
    this.destino?.setEstado(cube);
  }
  animar(move: Move, ms: number): Promise<void> {
    return this.destino ? this.destino.animar(move, ms) : Promise.resolve();
  }
  ligar(destino: Renderizador): void {
    this.destino = destino;
    if (this.ultimo) destino.setEstado(this.ultimo);
  }
}

const NOMES_DA_VELOCIDADE: Record<number, string> = { 0.5: 'Devagar', 1: 'Normal', 2: 'Rápido' };

export function montarLicao(opcoes: OpcoesDaLicao): { elemento: HTMLElement; destruir: () => void } {
  const { licao, todas, progresso } = opcoes;
  const palco = new PalcoProxy();
  let player: Player | null = null;
  let cubo3d: { destruir(): void } | null = null;
  let destruido = false;

  // ---- cabeçalho da lição
  const titulo = el('h1', { tabindex: '-1', id: 'titulo-da-pagina' }, `Lição ${licao.numero}: ${licao.titulo}`);
  const voltar = el('a', { href: '#/', class: 'link-voltar' }, '← Todas as lições');

  const ajuda = el(
    'details',
    { class: 'ajuda' },
    el('summary', {}, 'Como ler os movimentos'),
    el(
      'p',
      {},
      'Cada letra é uma face do cubo: U = cima, D = baixo, F = frente, B = trás, R = direita, L = esquerda. A letra sozinha é um quarto de volta no sentido horário (olhando para aquela face). Com apóstrofo (R\'), o sentido é o contrário. Com 2 (R2), é meia volta. Segure o cubo como na tela: branco embaixo e verde na frente.',
    ),
  );

  // ---- área do cubo
  const aviso3d = el('p', { class: 'aviso-3d', role: 'status' }, 'Carregando o cubo 3D…');
  const hospedeiro = el(
    'div',
    {
      class: 'cubo3d',
      role: 'group',
      'aria-label':
        'Cubo 3D. Arraste para girar a vista, ou use as setas do teclado. A descrição de cada movimento aparece em texto ao lado.',
    },
  );

  // ---- painel do passo
  const abas = el('div', { class: 'abas', role: 'group', 'aria-label': 'Exemplos desta lição' });
  const textoDoPasso = el('p', { class: 'texto-do-passo' });
  const listaDeMovimentos = el('ol', { class: 'movimentos', 'aria-label': 'Sequência de movimentos' });
  const agora = el('p', { class: 'agora', role: 'status', 'aria-live': 'polite' });

  const botao = (rotulo: string, acao: () => void, extra: Record<string, string> = {}): HTMLButtonElement => {
    const b = el('button', { type: 'button', ...extra }, rotulo);
    b.addEventListener('click', acao);
    return b;
  };
  const bRecomecar = botao('Recomeçar', () => player?.recomecar());
  const bVoltar = botao('Voltar', () => void player?.voltar());
  const bTocar = botao('Tocar', () => {
    if (!player) return;
    if (player.estado.tocando) player.pausar();
    else void player.tocar();
  }, { class: 'principal' });
  const bProximo = botao('Próximo', () => void player?.proximo());
  const seletor = el('select', { id: 'velocidade' });
  for (const v of VELOCIDADES) seletor.append(el('option', { value: String(v) }, NOMES_DA_VELOCIDADE[v] ?? `${v}×`));
  seletor.value = '1';
  seletor.addEventListener('change', () => {
    if (player) player.velocidade = Number(seletor.value);
  });
  const controles = el(
    'div',
    { class: 'controles' },
    bRecomecar,
    bVoltar,
    bTocar,
    bProximo,
    el('label', { for: 'velocidade' }, 'Velocidade ', seletor),
  );

  const bConcluir = el('button', { type: 'button', class: 'concluir' });
  const atualizarConcluir = (): void => {
    const feita = progresso.estaConcluida(licao.id);
    bConcluir.setAttribute('aria-pressed', String(feita));
    bConcluir.textContent = feita ? '✓ Lição concluída (clique para desmarcar)' : 'Marcar lição como concluída';
  };
  bConcluir.addEventListener('click', () => {
    progresso.alternar(licao.id);
  });
  atualizarConcluir();
  const cancelarAssinatura = progresso.assinar(atualizarConcluir);

  const indice = todas.findIndex((l) => l.id === licao.id);
  const anterior = todas[indice - 1];
  const proxima = todas[indice + 1];
  const navegacao = el(
    'nav',
    { class: 'navegacao-de-licoes', 'aria-label': 'Navegar entre lições' },
    anterior ? el('a', { href: `#/camadas/${anterior.numero}` }, `← Lição ${anterior.numero}`) : el('span', {}),
    proxima ? el('a', { href: `#/camadas/${proxima.numero}` }, `Lição ${proxima.numero} →`) : el('span', {}),
  );

  // ---- lógica
  const reduzirMovimento = (): boolean =>
    typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const desenharMovimentos = (movs: readonly Move[], estado: EstadoDoPlayer): void => {
    listaDeMovimentos.replaceChildren(
      ...movs.map((m, i) => {
        const classe = i < estado.indice ? 'feito' : i === estado.indice ? 'proximo' : '';
        return el('li', { class: classe, 'aria-current': i === estado.indice ? 'step' : undefined }, formatMove(m));
      }),
    );
  };

  const aoMudar = (movs: readonly Move[]) => (estado: EstadoDoPlayer): void => {
    desenharMovimentos(movs, estado);
    bTocar.textContent = estado.tocando ? 'Pausar' : estado.indice >= estado.total ? 'Ver de novo' : 'Tocar';
    bVoltar.disabled = estado.indice === 0;
    bProximo.disabled = estado.indice >= estado.total;
    if (estado.ultimo) {
      const prefixo = estado.desfeito ? 'Desfeito: ' : '';
      const fim = estado.indice >= estado.total && !estado.desfeito ? ' Fim da sequência.' : '';
      // Ao desfazer, `ultimo` já é o giro contrário que de fato foi feito no cubo.
      agora.textContent = `${prefixo}${descreverMovimento(estado.ultimo)}${fim}`;
    } else {
      agora.textContent = 'Pronto para começar. Aperte "Tocar" ou "Próximo".';
    }
  };

  const abrirPasso = (passo: Passo, numero: number): void => {
    player?.descartar();
    textoDoPasso.textContent = passo.texto;
    const movs = parse(passo.movimentos);
    player = new Player(palco, passo.preparo, passo.movimentos, {
      reduzirMovimento: reduzirMovimento(),
      aoMudar: aoMudar(movs),
    });
    player.velocidade = Number(seletor.value);
    [...abas.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === numero)));
  };

  if (licao.passos.length > 1) {
    licao.passos.forEach((passo, i) => {
      const b = el('button', { type: 'button', 'aria-pressed': String(i === 0) }, `Exemplo ${i + 1}`);
      b.addEventListener('click', () => abrirPasso(passo, i));
      abas.append(b);
    });
  }
  abrirPasso(licao.passos[0]!, 0);

  // 3D: carregado só agora, para a página abrir leve. Sem WebGL, as lições seguem só em texto.
  void import('./cube3d').then(async ({ Cubo3D }) => {
    const cubo = await Cubo3D.criar(hospedeiro);
    if (destruido) {
      cubo?.destruir();
      return;
    }
    if (!cubo) {
      aviso3d.textContent =
        'Seu navegador não conseguiu mostrar o cubo 3D. Siga a lição pelos textos e pela sequência de movimentos.';
      return;
    }
    cubo3d = cubo;
    aviso3d.remove();
    palco.ligar(cubo);
  }).catch(() => {
    aviso3d.textContent = 'Não foi possível carregar o cubo 3D. Siga a lição pelos textos.';
  });

  const elemento = el(
    'article',
    { class: 'licao' },
    voltar,
    titulo,
    el('p', { class: 'objetivo' }, licao.objetivo),
    ajuda,
    el(
      'div',
      { class: 'palco' },
      el('div', { class: 'coluna-cubo' }, hospedeiro, aviso3d),
      el(
        'div',
        { class: 'painel' },
        licao.passos.length > 1 ? abas : null,
        textoDoPasso,
        el('h2', { class: 'subtitulo' }, 'Movimentos'),
        listaDeMovimentos,
        agora,
        controles,
        bConcluir,
      ),
    ),
    navegacao,
  );

  return {
    elemento,
    destruir: () => {
      destruido = true;
      cancelarAssinatura();
      player?.descartar();
      cubo3d?.destruir();
    },
  };
}
