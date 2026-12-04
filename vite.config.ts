import { defineConfig } from 'vitest/config';

// Caminho-base = nome do repositório no GitHub Pages (RF-10).
export default defineConfig({
  base: '/Desafio-SIC/',
  build: {
    // O Three.js (~740 kB) fica num bloco separado e só carrega ao abrir uma lição; o aviso de
    // tamanho padrão (500 kB) não se aplica a ele. A página inicial tem cerca de 20 kB.
    chunkSizeWarningLimit: 800,
  },
  test: {
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
  },
});
