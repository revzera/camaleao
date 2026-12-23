import { test, expect, type Page, type BrowserContext } from '@playwright/test'

/**
 * Edge case de reconexão: o host fecha a aba/navegador no meio da partida.
 * O comportamento esperado, já implementado no código (ver
 * components/game/game-screen.tsx: `hostIsGone`/`claimHost`, e
 * app/api/rooms/[code]/transfer-host), é:
 *   1. Depois de ~3s sem presença Ably do host, os demais veem o banner
 *      "Host desconectado" com um botão "Assumir".
 *   2. Qualquer jogador pode assumir o host (POST /transfer-host).
 *   3. O novo host ganha os controles de host (ex.: "Pular quem está AFK"
 *      pra destravar o turno do jogador que sumiu, "Abrir votação" etc.) e
 *      a partida pode continuar até o fim sem o host original.
 *
 * Esse teste não cobre volta do jogador original (ele não reconecta neste
 * cenário — simplesmente fechamos o context). Não há reconexão automática
 * de sessão implementada além do claim de host; ver relato no fim da tarefa.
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

/**
 * Fecha o tour "Como jogar" se estiver aberto, sem repetir a tentativa
 * depois de fechado — ver comentário completo em word-hint-full-match.spec.ts
 * (o <dialog> nunca sai do DOM, só recebe translateY(101%), então
 * `isVisible()` continua `true` pra sempre e re-clicar travaria o loop
 * esperando actionability de um alvo fora da viewport).
 */
async function closeTourIfOpen(page: Page, alreadyClosed: Set<Page>) {
  if (alreadyClosed.has(page)) return
  // Escopo pelo dialog do tour ("Como jogar") — existe outro botão "Fechar"
  // sempre no DOM (Sheet de Opções do GameScreen), então um getByRole solto
  // bate em 2 elementos (strict mode).
  const tourDialog = page.getByRole('dialog').filter({ hasText: 'Como jogar' })
  const closeBtn = tourDialog.getByRole('button', { name: /fechar/i })
  const visible = await closeBtn.isVisible().catch(() => false)
  if (!visible) return
  try {
    await closeBtn.click({ timeout: 3_000 })
  } catch {
    return
  }
  alreadyClosed.add(page)
}

test.describe('host desconecta no meio da partida', () => {
  // Ver comentário equivalente em word-hint-full-match.spec.ts — `next dev`
  // é lento o bastante pra precisar de folga generosa aqui também.
  test.setTimeout(280_000)

  test('outro jogador assume o host e a partida continua até o reveal', async ({ browser }) => {
    const host = await createPlayerContext(browser, 'HostOriginal')
    const p2 = await createPlayerContext(browser, 'Duda')
    const p3 = await createPlayerContext(browser, 'Elia')

    try {
      await host.page.goto('/')
      await host.page.getByPlaceholder('Seu nome').fill(host.name)
      await host.page.locator('form').getByRole('button', { name: /criar sala/i }).click()
      await host.page.waitForURL(/\/room\/[A-Z0-9]+/)
      const roomCode = host.page.url().match(/\/room\/([A-Z0-9]+)/)?.[1]
      expect(roomCode).toBeTruthy()

      for (const p of [p2, p3]) {
        await p.page.goto(`/room/${roomCode}`)
        await p.page.getByPlaceholder('Seu nome').fill(p.name)
        await p.page.getByRole('button', { name: /entrar na sala/i }).click()
        await expect(p.page.getByText(/^Esperando .+ começar$/)).toBeVisible({ timeout: 15_000 })
      }
      await expect(host.page.getByRole('button', { name: /começar com 3/i })).toBeVisible({ timeout: 15_000 })

      await host.page.getByRole('button', { name: /começar com 3/i }).click()
      for (const p of [host, p2, p3]) {
        await expect(p.page.getByText('Fase · Perguntas')).toBeVisible({ timeout: 20_000 })
      }

      // Fecha o tour "Como jogar" (aparece automaticamente na 1ª vez que
      // cada navegador vê este modo) antes de qualquer interação real.
      const tourClosed = new Set<Page>()
      for (const p of [host, p2, p3]) await closeTourIfOpen(p.page, tourClosed)

      // ── Host some do jogo sem avisar (fecha o context) ──
      await host.context.close()

      // ── Demais veem "Host desconectado" após o debounce e um assume ──
      // O fechamento abrupto do context (sem "leave" limpo no protocolo Ably)
      // só é percebido pelo lado servidor depois do timeout de heartbeat da
      // conexão Ably (pode passar bem dos 3s de debounce da UI) — timeout
      // generoso aqui.
      await expect(p2.page.getByText('Host desconectado')).toBeVisible({ timeout: 60_000 })
      await p2.page.getByRole('button', { name: /assumir/i }).click()

      // ── Segue a partida: destrava o turno do host sumido e responde os próprios ──
      const survivors = [p2, p3]
      const deadline = Date.now() + 120_000
      while (Date.now() < deadline) {
        const inDiscussion = await p2.page.getByText('Fase · Discussão').isVisible().catch(() => false)
        if (inDiscussion) break

        for (const p of survivors) {
          await closeTourIfOpen(p.page, tourClosed)
          const isMyTurn = await p.page.locator('.cml-header-title', { hasText: 'Sua vez!' }).isVisible().catch(() => false)
          if (!isMyTurn) continue
          try {
            const input = p.page.getByPlaceholder('Sua resposta...')
            await input.fill(`resposta de ${p.name}`, { timeout: 5_000 })
            await p.page.getByRole('button', { name: /^enviar$/i }).click({ timeout: 5_000 })
          } catch {
            continue
          }
        }
        // Se ninguém dos sobreviventes está na vez, é o turno do host sumido —
        // o novo host (p2) pula quem está AFK pra destravar.
        const skipBtn = p2.page.getByRole('button', { name: /pular quem está afk/i })
        if (await skipBtn.isVisible().catch(() => false)) {
          await skipBtn.click().catch(() => {})
        }
        await p2.page.waitForTimeout(200)
      }

      await expect(p2.page.getByText('Fase · Discussão')).toBeVisible({ timeout: 20_000 })
      await p2.page.getByRole('button', { name: /abrir votação/i }).click()

      for (const p of survivors) {
        await expect(p.page.getByText('Quem é o impostor?')).toBeVisible({ timeout: 20_000 })
      }

      // Vota explicitamente em alguém que não seja ele mesmo
      await p2.page.getByRole('button', { name: new RegExp(p3.name, 'i') }).click()
      await p3.page.getByRole('button', { name: new RegExp(p2.name, 'i') }).click()

      await expect(p2.page.getByRole('button', { name: /jogar de novo/i })).toBeVisible({ timeout: 60_000 })
    } finally {
      for (const p of [p2, p3]) await p.context.close()
    }
  })
})
