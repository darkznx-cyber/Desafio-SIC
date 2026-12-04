import { describe, expect, it, vi } from 'vitest';
import { CHAVE_DO_PROGRESSO, criarProgresso, type Armazenamento } from './progress';

const IDS = ['a', 'b', 'c'];

/** Um armazenamento compartilhado por duas "abas" (dois criarProgresso). */
function armazenamentoCompartilhado(): Armazenamento & { dados: Map<string, string> } {
  const dados = new Map<string, string>();
  return {
    dados,
    getItem: (k) => dados.get(k) ?? null,
    setItem: (k, v) => void dados.set(k, v),
    removeItem: (k) => void dados.delete(k),
  };
}

const gravadas = (arm: { dados: Map<string, string> }): string[] =>
  (JSON.parse(arm.dados.get(CHAVE_DO_PROGRESSO) ?? '{"concluidas":[]}').concluidas as string[]).sort();

describe('progresso com duas abas abertas (I5)', () => {
  it('marcar numa aba não apaga o que a outra marcou', () => {
    const arm = armazenamentoCompartilhado();
    const aba1 = criarProgresso(arm, IDS);
    const aba2 = criarProgresso(arm, IDS);
    aba1.alternar('a');
    aba2.alternar('b');
    expect(gravadas(arm)).toEqual(['a', 'b']);
    expect(aba2.estaConcluida('a')).toBe(true);
  });

  it('apagar numa aba e marcar na outra não ressuscita o que foi apagado', () => {
    const arm = armazenamentoCompartilhado();
    const aba1 = criarProgresso(arm, IDS);
    aba1.alternar('a');
    const aba2 = criarProgresso(arm, IDS);
    aba1.apagar();
    aba2.alternar('b');
    expect(gravadas(arm)).toEqual(['b']);
  });

  it('recarregar() relê o armazenamento (é o que o evento "storage" aciona)', () => {
    const arm = armazenamentoCompartilhado();
    const aba1 = criarProgresso(arm, IDS);
    const aba2 = criarProgresso(arm, IDS);
    aba1.alternar('c');
    expect(aba2.estaConcluida('c')).toBe(false);
    aba2.recarregar();
    expect(aba2.estaConcluida('c')).toBe(true);
  });

  it('assinar avisa em alternar, apagar e recarregar, e cancelar a assinatura funciona', () => {
    const arm = armazenamentoCompartilhado();
    const p = criarProgresso(arm, IDS);
    const ouvinte = vi.fn();
    const cancelar = p.assinar(ouvinte);
    p.alternar('a');
    p.apagar();
    p.recarregar();
    expect(ouvinte).toHaveBeenCalledTimes(3);
    cancelar();
    p.alternar('b');
    expect(ouvinte).toHaveBeenCalledTimes(3);
  });
});
