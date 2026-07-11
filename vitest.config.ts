import { defineConfig } from 'vitest/config'
import { loadEnv } from 'vite'

export default defineConfig(({ mode }) => ({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: 'node',
    include: ['**/*.test.ts'],
    exclude: ['node_modules', '.next'],
    // Testes de integração (lib/game/engine, lib/game/modes) batem no mesmo
    // Postgres do dev (ver lib/game/testing/db-helpers.ts) — carrega
    // .env/.env.local igual o Next.js faz, já que o Vitest não faz isso sozinho.
    env: loadEnv(mode, process.cwd(), ''),
    // Vários round-trips reais até a Neon por teste (cada teste simula uma
    // sequência de ações de partida inteira) — o default de 5s estoura fácil.
    testTimeout: 30_000,
  },
}))
