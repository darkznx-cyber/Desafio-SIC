import { describe, expect, it } from 'vitest';
import { descreverMovimento } from './descricao';

describe('descrição dos movimentos', () => {
  it('descreve giro horário, anti-horário e meia volta em português', () => {
    expect(descreverMovimento({ face: 'R', turns: 1 })).toBe(
      'Gire a face da direita um quarto de volta no sentido horário.',
    );
    expect(descreverMovimento({ face: 'U', turns: 3 })).toBe(
      'Gire a face de cima um quarto de volta no sentido anti-horário.',
    );
    expect(descreverMovimento({ face: 'F', turns: 2 })).toBe('Gire a face da frente meia volta.');
  });
});
