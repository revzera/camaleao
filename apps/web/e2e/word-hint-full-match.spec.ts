import { test, expect, type Page, type BrowserContext } from '@playwright/test'

/**
 * Fluxo central multiplayer do Camaleão (modo `word-hint`, o mais simples —
 * ver CLAUDE.md §11), fim-a-fim contra o dev server real e o Postgres real
 * (mesma convenção dos testes de integração em lib/game/*.test.ts — ver
 * vitest.config.ts). Cada `BrowserContext` = um jogador/celular diferente:
 * a sessão é uma cookie assinada (lib/session.ts), então contexts isolados
 * bastam pra simular jogadores distintos, sem precisar de mocks.
 *
 * Cobre: criar sala -> entrar via link/código com nick -> host configura o
 * modo -> iniciar -> dar dicas em turnos -> discussão -> votar -> reveal ->
 * volta ao lobby -> jogar uma segunda partida na mesma sala sem recarregar.
 */

interface PlayerCtx {
  name: string
  context: BrowserContext
  page: Page
}

async function createPlayerContext(browser: import('@playwright/test').Browser, name: string): Promise<PlayerCtx> {
  const context = await browser.newContext()
  const page = await context.newPage()
  return { name, context, page }
}

/** Preenche o form de entrada (join-form ou o form "criar sala" da landing) e envia. */
async function fillNickAndSubmit(page: Page, nick: string) {
  await page.getByPlaceholder('Seu nome').fill(nick)
}

/**
 * Fecha o tour "Como jogar" se ele estiver aberto AGORA — sem repetir a
 * tentativa depois. O <dialog> do tour (components/game/tour-sheet.tsx)
 * nunca sai do DOM quando fecha, só recebe `translateY(101%)` (fica fora da
 * viewport); `isVisible()` do Playwright continua `true` pra sempre depois
 * disso (bounding box não-vazio, sem `display:none`), então chamar
 * `.click()" de novo faria a ação esperar (até o timeout) por um elemento
 * que nunca vai ficar "actionable" — travando o loop de turnos por até 30s
 * a cada tentativa. Por isso: timeout curto e silencioso, e só entra aqui
 * enquanto ainda não fechamos pra esse jogador.
 */
async function closeTourIfOpen(page: Page, alreadyClosed: Set<Page>) {
  if (alreadyClosed.has(page)) return
  // Escopo pelo dialog do tour especificamente ("Como jogar") — o botão
  // "Fechar" genérico também existe (sempre no DOM) no Sheet de Opções do
  // GameScreen, então um getByRole solto bate em 2 elementos (strict mode).
  const tourDialog = page.getByRole('dialog').filter({ hasText: 'Como jogar' })
  const closeBtn = tourDialog.getByRole('button', { name: /fechar/i })
  const visible = await closeBtn.isVisible().catch(() => false)
  if (!visible) return
  try {
    await closeBtn.click({ timeout: 3_000 })
  } catch {
    // Se não conseguiu clicar a tempo, tenta de novo na próxima chamada.
    return
  }
  alreadyClosed.add(page)
}

test.describe('word-hint: partida multiplayer completa', () => {
  // `next dev` (webpack) é bem mais lento que produção — cada round-trip de
  // API na fase de perguntas leva ~0.7-1.5s neste ambiente, e são 9 respostas
  // (3 rodadas x 3 jogadores) até a discussão abrir. Timeout generoso pra
  // não confundir "ambiente de dev lento" com teste quebrado.
  test.setTimeout(300_000)

  test('cria sala, 3 jogadores entram, jogam uma rodada completa e jogam de novo', async ({ browser }) => {
    const host = await createPlayerContext(browser, 'Anfitriã')
    const p2 = await createPlayerContext(browser, 'Bruno')
    const p3 = await createPlayerContext(browser, 'Carla')
    const players = [host, p2, p3]

    try {
      // ── 1. Host cria a sala ──────────────────────────────────────
      await host.page.goto('/')
      await fillNickAndSubmit(host.page, host.name)
      await host.page.locator('form').getByRole('button', { name: /criar sala/i }).click()
      await host.page.waitForURL(/\/room\/[A-Z0-9]+/)

      const roomUrl = host.page.url()
      const roomCode = roomUrl.match(/\/room\/([A-Z0-9]+)/)?.[1]
      expect(roomCode).toBeTruthy()

      // Lobby do host carregou (roster + botão de iniciar visível)
      await expect(host.page.getByText(roomCode!)).toBeVisible()

      // ── 2. Os demais entram pelo link/código, escolhem nick ─────
      for (const p of [p2, p3]) {
        await p.page.goto(`/room/${roomCode}`)
        await fillNickAndSubmit(p.page, p.name)
        await p.page.getByRole('button', { name: /entrar na sala/i }).click()
        // Espera a troca real pro lobby (o join faz um router.refresh() client-side,
        // networkidle sozinho não garante que o RSC já re-renderizou). O badge
        // "Jogadores" é só visualmente maiúsculo via CSS (text-transform),
        // o texto real no DOM é "Jogadores" — daí o matcher case-insensitive.
        await expect(p.page.getByText('Jogadores', { exact: true })).toBeVisible({ timeout: 15_000 })
      }

      // Todos os clientes devem eventualmente ver os 3 jogadores no roster
      for (const p of players) {
        await expect(p.page.getByText('3 na sala')).toBeVisible({ timeout: 15_000 })
      }

      // ── 3. Host confirma modo padrão (Camaleão / word-hint) e inicia ──
      await expect(host.page.getByRole('button', { name: /começar o jogo/i })).toBeEnabled({ timeout: 15_000 })
      await host.page.getByRole('button', { name: /começar o jogo/i }).click()

      // Todos devem sair do lobby e entrar na tela de jogo (fase de perguntas)
      for (const p of players) {
        await expect(p.page.getByText('Fase · Perguntas')).toBeVisible({ timeout: 20_000 })
      }

      // Cada jogador vê o tour "Como jogar" na primeira vez que encontra o
      // modo (localStorage por navegador — ver components/game/tour-sheet.tsx),
      // e ele cobre a tela inteira. Fecha em todos antes de interagir.
      const tourClosed = new Set<Page>()
      for (const p of players) await closeTourIfOpen(p.page, tourClosed)

      // ── 4. Fase de dicas/perguntas — turnos: cada um responde quando for a vez ──
      // rounds=3 (padrão) × 3 jogadores = 9 respostas até a fase virar 'discussion'.
      const discussionDeadline = Date.now() + 180_000
      while (Date.now() < discussionDeadline) {
        // Se qualquer jogador já está em discussão, a rodada de dicas acabou.
        const anyInDiscussion = await Promise.race(
          players.map((p) => p.page.getByText('Fase · Discussão').isVisible().catch(() => false)),
        )
        if (anyInDiscussion) break

        for (const p of players) {
          await closeTourIfOpen(p.page, tourClosed)
          const isMyTurn = await p.page.getByText('Sua vez!').isVisible().catch(() => false)
          if (!isMyTurn) continue
          // Round-trip de rede lento no dev server pode fazer o fill/click
          // colidir com um re-render no meio (input perde foco/valor) — não
          // deixa isso derrubar o teste inteiro, só tenta de novo no próximo
          // ciclo do while.
          try {
            const input = p.page.getByPlaceholder('Sua resposta...')
            await input.fill(`resposta de ${p.name}`, { timeout: 5_000 })
            await p.page.getByRole('button', { name: /^enviar$/i }).click({ timeout: 5_000 })
          } catch {
            continue
          }
        }
        await host.page.waitForTimeout(150)
      }

      for (const p of players) {
        await expect(p.page.getByText('Fase · Discussão')).toBeVisible({ timeout: 20_000 })
      }

      // ── 5. Discussão -> host abre a votação ─────────────────────
      await host.page.getByRole('button', { name: /abrir votação/i }).click()

      for (const p of players) {
        await expect(p.page.getByText('Quem é o impostor?')).toBeVisible({ timeout: 20_000 })
      }

      // ── 6. Votação — cada jogador vota em outro (não pode votar em si) ──
      for (let i = 0; i < players.length; i++) {
        const voter = players[i]
        const target = players[(i + 1) % players.length]
        await voter.page.getByRole('button', { name: new RegExp(target.name, 'i') }).click()
      }

      // Depois de todo mundo votar, a votação fecha sozinha (~5s) e o
      // servidor resolve o resultado -> fase 'reveal'. Timeout maior aqui:
      // sob carga concorrente de 3 browsers batendo no mesmo Postgres (Neon)
      // durante minutos, o refetch de algum jogador específico pode atrasar
      // bem além do resto (mesma flakiness documentada em vitest.config.ts).
      // "Jogar de novo" só aparece pro host (ImpostorRevealView) — os demais
      // só veem o card de resultado, sem esse botão.
      for (const p of players) {
        await expect(p.page.getByText('Resultado', { exact: true })).toBeVisible({ timeout: 60_000 })
      }
      await expect(host.page.getByRole('button', { name: /jogar de novo/i })).toBeVisible({ timeout: 20_000 })

      // ── 7. Host reinicia -> volta ao lobby (sem recarregar a página) ──
      await host.page.getByRole('button', { name: /jogar de novo/i }).click()
      await expect(host.page.getByRole('button', { name: /começar o jogo/i })).toBeVisible({ timeout: 20_000 })

      // Os demais também devem ter voltado ao lobby (via evento Ably
      // game:reset-to-lobby + refetch de segurança)
      for (const p of [p2, p3]) {
        await expect(p.page.getByText('Aguardando o host iniciar a partida...')).toBeVisible({ timeout: 20_000 })
      }

      // ── 8. Segunda partida na mesma sala, sem reload manual ──────
      await host.page.getByRole('button', { name: /começar o jogo/i }).click()
      for (const p of players) {
        await expect(p.page.getByText('Fase · Perguntas')).toBeVisible({ timeout: 20_000 })
      }
    } finally {
      for (const p of players) await p.context.close()
    }
  })
})
