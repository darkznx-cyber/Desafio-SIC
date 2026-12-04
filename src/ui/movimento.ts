const CONSULTA = '(prefers-reduced-motion: reduce)';

function consulta(): MediaQueryList | null {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(CONSULTA) : null;
}

/** Verdadeiro quando o sistema pede menos movimento (RF-12). Sem `matchMedia`, não reduz. */
export function reduzirMovimento(): boolean {
  return consulta()?.matches ?? false;
}

/** Avisa quando a preferência muda, sem recarregar. Devolve a função que cancela o aviso. */
export function aoMudarMovimento(aoMudar: (reduzir: boolean) => void): () => void {
  const lista = consulta();
  if (!lista) return () => undefined;
  const ouvinte = (e: { matches: boolean }): void => aoMudar(e.matches);
  lista.addEventListener('change', ouvinte);
  return () => lista.removeEventListener('change', ouvinte);
}
