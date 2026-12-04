import { el } from './dom';

export const TEXTO_DE_PRIVACIDADE =
  'Privacidade: o seu progresso fica só neste aparelho, dentro do navegador. A sua escolha de tema (escuro ou claro) também. Nada é enviado para nenhum servidor e este site não coleta dados pessoais.';

export function criarAvisoDePrivacidade(): HTMLElement {
  return el('aside', { class: 'privacidade', 'aria-label': 'Privacidade' }, el('p', {}, TEXTO_DE_PRIVACIDADE));
}
