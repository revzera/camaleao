# Camaleão — Web

App web (PWA) em Next.js — App Router, TypeScript strict, Tailwind, Prisma/
Neon, Ably, Serwist. Também é o **backend** de todo o Camaleão: os apps
nativos (`../ios`, `../android`) consomem as mesmas rotas em `app/api/**`
(contrato documentado em `../../packages/api-contract`).

## Rodando localmente

Da raiz do monorepo (o `pnpm-workspace.yaml` cobre este pacote):

```bash
pnpm install
pnpm dev          # atalho de root pra `pnpm --filter @camaleao/web dev`
```

Ou direto daqui dentro (`apps/web/`):

```bash
pnpm dev              # next dev -p 8000
pnpm dev:safe         # com o guard-rail de processo/memória (ver scripts/dev-guard.ps1)
pnpm test             # vitest run
pnpm test:e2e         # playwright
```

Abra [http://localhost:8000](http://localhost:8000).

⚠️ `next dev`/Turbopack já travou a máquina neste projeto ao multiplicar
processos `node` órfãos — prefira sempre `pnpm dev:safe` (ou
`dev:safe:webpack`) em vez de `pnpm dev` direto. Ver o guard-rail em
`scripts/dev-guard.ps1`.

## Variáveis de ambiente

Ver `.env.local` (não versionado) pra lista
completa (`DATABASE_URL`, `ABLY_API_KEY`, `AUTH_SECRET`, etc.).

## Quais testes rodar

- **Mexendo num jogo:** só os dele. `pnpm test na-medida` pega todo arquivo com esse nome no caminho.
- **Antes de abrir o PR:** `pnpm test:mudou` roda só o que depende dos arquivos mudados. Mexer em parte comum (engine, lobby, avisos da sala) puxa mais jogos sozinho.
- **No PR:** o GitHub roda tudo, em três partes, num banco descartável (`.github/workflows/testes.yml`). Só junta na `main` com tudo verde.
