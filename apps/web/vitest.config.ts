import { defineConfig } from 'vitest/config'
import { loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    // Default 'node' pra testes de engine/rota (batem no Postgres real, não
    // precisam de DOM). Componentes .test.tsx pedem jsdom via comentário
    // "// @vitest-environment jsdom" no topo do próprio arquivo.
    environment: 'node',
    include: ['**/*.test.ts', '**/*.test.tsx'],
    exclude: ['node_modules', '.next'],
    setupFiles: ['./vitest.setup.ts'],
    // Testes de integração (lib/game/engine, lib/game/modes) batem no mesmo
    // Postgres do dev (ver lib/game/testing/db-helpers.ts) — carrega
    // .env/.env.local igual o Next.js faz, já que o Vitest não faz isso sozinho.
    env: loadEnv(mode, process.cwd(), ''),
    // Vários round-trips reais até a Neon por teste (cada teste simula uma
    // sequência de ações de partida inteira) — o default de 5s estoura fácil.
    testTimeout: 30_000,
    // A suíte inteira bate no mesmo Postgres real (Neon). Com muitos arquivos
    // de teste rodando em paralelo (cada um com seu próprio PrismaClient),
    // o pool de conexões satura e as queries começam a competir por latência
    // — na prática isso já derrubou transações internas do próprio código
    // (não só os testes) por estourar timeout sob carga. Limitar o número de
    // workers concorrentes troca velocidade da suíte por confiabilidade.
    maxWorkers: 4,
  },
}))
