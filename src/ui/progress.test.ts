import { describe, expect, it } from 'vitest';
import { CHAVE_DO_PROGRESSO, criarProgresso, type Armazenamento } from './progress';

const IDS = ['a', 'b', 'c', 'd'];

function armazenamentoFalso(inicial?: string): Armazenamento & { dados: Map<string, string> } {
  const dados = new Map<string, string>();
  if (inicial !== undefined) dados.set(CHAVE_DO_PROGRESSO, inicial);
  return {
    dados,
    getItem: (k) => dados.get(k) ?? null,
    setItem: (k, v) => void dados.set(k, v),
    removeItem: (k) => void dados.delete(k),
  };
}

describe('progresso (CA-05)', () => {
  it('começa vazio, salvando, sem aviso', () => {
    const p = criarProgresso(armazenamentoFalso(), IDS);
    expect(p.quantas(IDS)).toBe(0);
    expect(p.porcentagem(IDS)).toBe(0);
    expect(p.salva).toBe(true);
    expect(p.aviso).toBeNull();
  });

  it('concluir uma lição, "recarregar" (novo criarProgresso) e ver a lição concluída', () => {
    const arm = armazenamentoFalso();
    criarProgresso(arm, IDS).alternar('b');
    const depois = criarProgresso(arm, IDS);
    expect(depois.estaConcluida('b')).toBe(true);
    expect(depois.estaConcluida('a')).toBe(false);
    expect(depois.porcentagem(IDS)).toBe(25);
  });

  it('alternar de novo desmarca a lição', () => {
    const p = criarProgresso(armazenamentoFalso(), IDS);
    p.alternar('a');
    p.alternar('a');
    expect(p.estaConcluida('a')).toBe(false);
  });

  it('calcula a porcentagem arredondada', () => {
    const p = criarProgresso(armazenamentoFalso(), IDS);
    p.alternar('a');
    expect(p.porcentagem(['a', 'b', 'c'])).toBe(33);
    expect(p.porcentagem([])).toBe(0);
  });

  it('apagar remove tudo do aparelho', () => {
    const arm = armazenamentoFalso();
    const p = criarProgresso(arm, IDS);
    p.alternar('a');
    p.apagar();
    expect(p.quantas(IDS)).toBe(0);
    expect(arm.dados.has(CHAVE_DO_PROGRESSO)).toBe(false);
  });

  it('ignora ids desconhecidos, tanto ao ler quanto ao marcar', () => {
    const arm = armazenamentoFalso(JSON.stringify({ versao: 1, concluidas: ['a', 'zzz', 42, '<img src=x>'] }));
    const p = criarProgresso(arm, IDS);
    expect(p.estaConcluida('a')).toBe(true);
    expect(p.quantas(IDS)).toBe(1);
    p.alternar('zzz'); // id desconhecido: não faz nada
    expect(p.quantas(IDS)).toBe(1);
    p.alternar('b'); // um salvamento de verdade grava só ids conhecidos
    expect(JSON.parse(arm.dados.get(CHAVE_DO_PROGRESSO)!).concluidas).toEqual(['a', 'b']);
  });

  it.each([
    ['JSON inválido', '{nao e json'],
    ['não é objeto', '42'],
    ['null', 'null'],
    ['versão errada', JSON.stringify({ versao: 99, concluidas: ['a'] })],
    ['sem lista', JSON.stringify({ versao: 1 })],
    ['lista de outro tipo', JSON.stringify({ versao: 1, concluidas: 'a' })],
  ])('com dado salvo corrompido (%s), abre, avisa e recomeça do zero', (_nome, texto) => {
    const p = criarProgresso(armazenamentoFalso(texto), IDS);
    expect(p.quantas(IDS)).toBe(0);
    expect(p.aviso).toMatch(/não consegui ler/i);
    expect(p.salva).toBe(true);
  });

  it('sem armazenamento (null), funciona na memória e avisa', () => {
    const p = criarProgresso(null, IDS);
    p.alternar('a');
    expect(p.estaConcluida('a')).toBe(true);
    expect(p.salva).toBe(false);
    expect(p.aviso).toMatch(/não está deixando salvar/i);
  });

  it('se o armazenamento lançar erro ao ler, não quebra e avisa', () => {
    const quebrado: Armazenamento = {
      getItem: () => {
        throw new Error('bloqueado');
      },
      setItem: () => undefined,
      removeItem: () => undefined,
    };
    const p = criarProgresso(quebrado, IDS);
    expect(p.salva).toBe(false);
    expect(p.aviso).not.toBeNull();
  });

  it('se gravar falhar (cota cheia), continua na memória e avisa', () => {
    const cheio: Armazenamento = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: () => undefined,
    };
    const p = criarProgresso(cheio, IDS);
    p.alternar('a');
    expect(p.estaConcluida('a')).toBe(true);
    expect(p.salva).toBe(false);
    expect(p.aviso).not.toBeNull();
  });
});
