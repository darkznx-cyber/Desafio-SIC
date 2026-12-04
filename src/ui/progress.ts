/**
 * Progresso do usuário, guardado só no navegador (localStorage). Nada sai do aparelho.
 * O que existe lá dentro é tratado como não confiável: formato validado, ids desconhecidos
 * descartados, e qualquer falha vira um aviso, nunca uma tela quebrada (RF-06).
 *
 * Várias abas: antes de cada gravação o estado é relido do armazenamento, então marcar uma
 * lição numa aba não apaga o que outra aba marcou; o evento "storage" aciona `recarregar()`.
 */
export const CHAVE_DO_PROGRESSO = 'cubo-magico:progresso';
const VERSAO = 1;

export type Armazenamento = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export interface Progresso {
  estaConcluida(id: string): boolean;
  alternar(id: string): void;
  apagar(): void;
  /** Relê o armazenamento (use quando outra aba mudou o progresso). */
  recarregar(): void;
  /** Avisa sempre que o progresso, ou o aviso, mudar. Devolve a função que cancela a assinatura. */
  assinar(ouvinte: () => void): () => void;
  /** Quantas das `ids` estão concluídas, de 0 a 100. */
  porcentagem(ids: readonly string[]): number;
  quantas(ids: readonly string[]): number;
  /** Falso quando o progresso não está sendo gravado no aparelho. */
  readonly salva: boolean;
  readonly aviso: string | null;
}

const AVISO_SEM_ARMAZENAMENTO =
  'Seu navegador não está deixando salvar o progresso. Ele vale só enquanto esta página estiver aberta.';
const AVISO_ILEGIVEL =
  'Não consegui ler o progresso que estava salvo, então começamos do zero. Nada foi enviado para lugar nenhum.';

/** Devolve o localStorage ou null se o navegador o bloquear (modo privado, políticas, etc.). */
export function obterArmazenamento(): Armazenamento | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function lerConcluidas(texto: string | null, idsConhecidos: ReadonlySet<string>): Set<string> | 'ilegivel' {
  if (texto === null) return new Set();
  let dado: unknown;
  try {
    dado = JSON.parse(texto);
  } catch {
    return 'ilegivel';
  }
  if (typeof dado !== 'object' || dado === null) return 'ilegivel';
  const { versao, concluidas } = dado as { versao?: unknown; concluidas?: unknown };
  if (versao !== VERSAO || !Array.isArray(concluidas)) return 'ilegivel';
  return new Set(concluidas.filter((id): id is string => typeof id === 'string' && idsConhecidos.has(id)));
}

export function criarProgresso(armazenamento: Armazenamento | null, idsConhecidos: readonly string[]): Progresso {
  const conhecidos = new Set(idsConhecidos);
  const ouvintes = new Set<() => void>();
  let concluidas = new Set<string>();
  let salva = armazenamento !== null;
  let aviso: string | null = armazenamento === null ? AVISO_SEM_ARMAZENAMENTO : null;

  const notificar = (): void => ouvintes.forEach((ouvinte) => ouvinte());

  /** Lê do armazenamento para a memória. Dado ilegível vira "vazio" + aviso. */
  const sincronizar = (): void => {
    if (!armazenamento || !salva) return;
    try {
      const lido = lerConcluidas(armazenamento.getItem(CHAVE_DO_PROGRESSO), conhecidos);
      if (lido === 'ilegivel') {
        concluidas = new Set();
        aviso = AVISO_ILEGIVEL;
      } else {
        concluidas = lido;
        if (aviso === AVISO_ILEGIVEL) aviso = null; // outra aba consertou o dado
      }
    } catch {
      salva = false;
      aviso = AVISO_SEM_ARMAZENAMENTO;
    }
  };

  const gravar = (): void => {
    if (!armazenamento || !salva) return;
    try {
      armazenamento.setItem(CHAVE_DO_PROGRESSO, JSON.stringify({ versao: VERSAO, concluidas: [...concluidas] }));
    } catch {
      salva = false;
      aviso = AVISO_SEM_ARMAZENAMENTO;
    }
  };

  sincronizar();

  const progresso: Progresso = {
    estaConcluida: (id) => concluidas.has(id),
    alternar(id) {
      if (!conhecidos.has(id)) return;
      sincronizar();
      if (concluidas.has(id)) concluidas.delete(id);
      else concluidas.add(id);
      gravar();
      notificar();
    },
    apagar() {
      concluidas = new Set();
      if (armazenamento) {
        try {
          armazenamento.removeItem(CHAVE_DO_PROGRESSO);
        } catch {
          salva = false;
          aviso = AVISO_SEM_ARMAZENAMENTO;
        }
      }
      notificar();
    },
    recarregar() {
      sincronizar();
      notificar();
    },
    assinar(ouvinte) {
      ouvintes.add(ouvinte);
      return () => void ouvintes.delete(ouvinte);
    },
    quantas: (ids) => ids.filter((id) => concluidas.has(id)).length,
    porcentagem(ids) {
      if (ids.length === 0) return 0;
      return Math.round((progresso.quantas(ids) / ids.length) * 100);
    },
    get salva() {
      return salva;
    },
    get aviso() {
      return aviso;
    },
  };
  return progresso;
}
