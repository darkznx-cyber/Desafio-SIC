import { describe, expect, it } from 'vitest';
import { createSolved, isSolved } from './cube';

describe('cubo (esqueleto)', () => {
  it('um cubo novo está resolvido', () => {
    expect(isSolved(createSolved())).toBe(true);
  });
});
