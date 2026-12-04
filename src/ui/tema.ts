import type { Armazenamento } from './progress';

/**
 * Tema da interface (escuro ou claro). A preferência fica só no aparelho (localStorage) e é
 * tratada como não confiável: só os dois literais abaixo são aceitos; qualquer outra coisa
 * vira o tema padrão. O script inline do `index.html` repete esta regra para aplicar o tema
 * antes da primeira pintura; `tests/tema-dom.test.ts` garante que os dois concordam.
 */
export const CHAVE_DO_TEMA = 'cubo-magico:tema';
export type Tema = 'escuro' | 'claro';
export const TEMA_PADRAO: Tema = 'escuro';

/** Classe posta em <html> só durante a troca, para a transição não rodar no carregamento. */
export const CLASSE_DE_TRANSICAO = 'tema-em-transicao';
/** 300 ms de transição (`--duracao-tema` em styles.css) mais uma folga curta. Nunca passa de 400 ms. */
export const MS_DA_TRANSICAO = 350;

export function lerTemaSalvo(armazenamento: Armazenamento | null): Tema {
  try {
    const valor = armazenamento?.getItem(CHAVE_DO_TEMA);
    return valor === 'claro' ? 'claro' : TEMA_PADRAO;
  } catch {
    return TEMA_PADRAO;
  }
}

export interface GerenciadorDeTema {
  readonly atual: Tema;
  alternar(): void;
}

export interface OpcoesDoTema {
  /** Com movimento reduzido, a troca é instantânea. */
  readonly reduzirMovimento?: () => boolean;
}

export function criarTema(
  armazenamento: Armazenamento | null,
  raiz: HTMLElement,
  opcoes: OpcoesDoTema = {},
): GerenciadorDeTema {
  let atual = lerTemaSalvo(armazenamento);
  let temporizador: ReturnType<typeof setTimeout> | undefined;
  raiz.dataset.tema = atual;

  return {
    get atual() {
      return atual;
    },
    alternar() {
      atual = atual === 'escuro' ? 'claro' : 'escuro';
      if (!opcoes.reduzirMovimento?.()) {
        raiz.classList.add(CLASSE_DE_TRANSICAO);
        clearTimeout(temporizador);
        temporizador = setTimeout(() => raiz.classList.remove(CLASSE_DE_TRANSICAO), MS_DA_TRANSICAO);
      }
      raiz.dataset.tema = atual;
      try {
        armazenamento?.setItem(CHAVE_DO_TEMA, atual);
      } catch {
        // Sem armazenamento, o tema vale só nesta sessão. Sem aviso: não é dado do usuário.
      }
    },
  };
}
