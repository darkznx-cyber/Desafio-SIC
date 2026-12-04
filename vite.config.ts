import { defineConfig } from 'vitest/config';

// Caminho-base = nome do repositório no GitHub Pages (RF-10).
export default defineConfig({
  base: '/Desafio-SIC/',
  test: {
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
  },
});
