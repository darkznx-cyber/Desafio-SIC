import { LICOES_CAMADAS } from '../content/layers';
import { el } from './dom';
import { montarLicao } from './lesson-view';
import { criarAvisoDePrivacidade } from './privacy';
import { reduzirMovimento } from './movimento';
import { CHAVE_DO_PROGRESSO, criarProgresso, obterArmazenamento, type Progresso } from './progress';
import { criarTema } from './tema';

const IDS_CAMADAS = LICOES_CAMADAS.map((l) => l.id);

function telaInicial(progresso: Progresso, rerenderizar: () => void): HTMLElement {
  const feitas = progresso.quantas(IDS_CAMADAS);
  const porcentagem = progresso.porcentagem(IDS_CAMADAS);
  const primeiraPendente = LICOES_CAMADAS.find((l) => !progresso.estaConcluida(l.id)) ?? LICOES_CAMADAS[0]!;

  const lista = el(
    'ol',
    { class: 'lista-de-licoes' },
    ...LICOES_CAMADAS.map((l) =>
      el(
        'li',
        {},
        el('a', { href: `#/camadas/${l.numero}` }, `Lição ${l.numero}: ${l.titulo}`),
        progresso.estaConcluida(l.id) ? el('span', { class: 'selo' }, ' ✓ concluída') : null,
      ),
    ),
  );

  const apagar = el('button', { type: 'button', class: 'secundario' }, 'Apagar meu progresso');
  apagar.addEventListener('click', () => {
    if (window.confirm('Apagar todo o seu progresso neste aparelho? Isso não pode ser desfeito.')) {
      progresso.apagar();
      rerenderizar();
    }
  });

  return el(
    'div',
    { class: 'inicio' },
    el('h1', { tabindex: '-1', id: 'titulo-da-pagina' }, 'Aprenda a resolver o cubo mágico'),
    el('p', { class: 'objetivo' }, 'Um passo de cada vez, com um cubo 3D que mostra cada movimento. Para qualquer idade.'),
    el(
      'section',
      { class: 'trilha', 'aria-labelledby': 'trilha-camadas' },
      el('h2', { id: 'trilha-camadas' }, 'Para iniciantes: método de camadas'),
      el('p', {}, 'Sete lições, da cruz branca até o cubo resolvido.'),
      el(
        'p',
        { class: 'resumo-do-progresso' },
        el('label', { for: 'barra-camadas' }, `${feitas} de ${IDS_CAMADAS.length} lições concluídas (${porcentagem}%)`),
        el('progress', { id: 'barra-camadas', max: String(IDS_CAMADAS.length), value: String(feitas) }, `${porcentagem}%`),
      ),
      el('a', { href: `#/camadas/${primeiraPendente.numero}`, class: 'botao-link' }, feitas === 0 ? 'Começar' : 'Continuar'),
      lista,
    ),
    el(
      'section',
      { class: 'trilha em-breve', 'aria-labelledby': 'trilha-cfop' },
      el('h2', { id: 'trilha-cfop' }, 'Para avançados: CFOP'),
      el('p', {}, 'Em breve: Cross, F2L, OLL e PLL, com todos os casos.'),
    ),
    el('div', { class: 'acoes-de-dados' }, apagar),
  );
}

/** Devolve a função que desliga os ouvintes (usada nos testes). */
export function iniciarApp(raiz: HTMLElement): () => void {
  const progresso = criarProgresso(obterArmazenamento(), IDS_CAMADAS);
  const principal = el('main', { id: 'conteudo' });
  const avisos = el('div', { class: 'avisos' });
  let atual: { destruir: () => void } | null = null;
  let primeiraRota = true;
  let naTelaInicial = false;

  // O aviso vale para qualquer tela; só existe no DOM quando há o que avisar.
  const desenharAviso = (): void => {
    avisos.replaceChildren(...(progresso.aviso ? [el('p', { class: 'aviso', role: 'status' }, el('strong', {}, 'Aviso:'), ` ${progresso.aviso}`)] : []));
  };

  const rota = (): void => {
    atual?.destruir();
    atual = null;
    naTelaInicial = false;
    const combinacao = /^#\/camadas\/(\d+)$/.exec(window.location.hash);
    const licao = combinacao ? LICOES_CAMADAS.find((l) => l.numero === Number(combinacao[1])) : undefined;

    if (licao) {
      const vista = montarLicao({
        licao,
        todas: LICOES_CAMADAS,
        progresso,
      });
      principal.replaceChildren(vista.elemento);
      atual = vista;
      document.title = `Lição ${licao.numero}: ${licao.titulo} — Cubo Mágico`;
    } else {
      naTelaInicial = true;
      principal.replaceChildren(telaInicial(progresso, rota));
      document.title = 'Cubo Mágico — aprenda a resolver';
    }
    if (!primeiraRota) document.getElementById('titulo-da-pagina')?.focus();
    primeiraRota = false;
    desenharAviso();
  };

  // Mudança vinda de outra aba: a tela inicial é redesenhada; a lição se atualiza sozinha.
  const aoMudarProgresso = (): void => {
    desenharAviso();
    if (naTelaInicial) {
      principal.replaceChildren(telaInicial(progresso, rota));
    }
  };
  const cancelarAssinatura = progresso.assinar(aoMudarProgresso);
  const aoArmazenar = (e: StorageEvent): void => {
    if (e.key === null || e.key === CHAVE_DO_PROGRESSO) progresso.recarregar();
  };

  const pular = el('a', { href: '#conteudo', class: 'pular' }, 'Ir para o conteúdo');
  pular.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('titulo-da-pagina')?.focus();
  });

  const tema = criarTema(obterArmazenamento(), document.documentElement, { reduzirMovimento });
  const botaoDeTema = el(
    'button',
    { type: 'button', class: 'tema-botao', 'aria-pressed': String(tema.atual === 'escuro') },
    'Tema escuro',
  );
  botaoDeTema.addEventListener('click', () => {
    tema.alternar();
    botaoDeTema.setAttribute('aria-pressed', String(tema.atual === 'escuro'));
  });

  const cabecalho = el(
    'header',
    { class: 'topo' },
    el('a', { href: '#/', class: 'marca' }, 'Cubo Mágico'),
    botaoDeTema,
  );
  const rodape = el('footer', {}, criarAvisoDePrivacidade());
  // Decorativo: grade e cubo de arame ao fundo, só em CSS. Fora da ordem de leitura e do foco.
  const fundo = el(
    'div',
    { class: 'fundo-ambiente', 'aria-hidden': 'true' },
    el('div', { class: 'cubo-fio' }, ...Array.from({ length: 6 }, () => el('span'))),
  );
  raiz.replaceChildren(pular, fundo, cabecalho, avisos, principal, rodape);
  window.addEventListener('hashchange', rota);
  window.addEventListener('storage', aoArmazenar);
  rota();
  return () => {
    window.removeEventListener('hashchange', rota);
    window.removeEventListener('storage', aoArmazenar);
    cancelarAssinatura();
    atual?.destruir();
  };
}
