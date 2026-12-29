'use client'

import { startTransition, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Avatar } from '@/components/ui/avatar'
import { Table } from '@/components/ui/table'

/** A página não carregou (quase sempre banco ou rede por um instante). A partida
 *  continua salva, então tenta de novo sozinho em vez de largar a pessoa aqui. */
export default function PageError({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter()
  const retry = useCallback(() => {
    startTransition(() => {
      router.refresh()
      reset()
    })
  }, [router, reset])

  useEffect(() => {
    const t = setInterval(retry, 4000)
    return () => clearInterval(t)
  }, [retry])

  return (
    <Table as="main" style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24, textAlign: 'center' }}>
      <Avatar nick="perdido" face="sherlock-holmes" color="#F4B53F" size={120} tilt={-5} />
      <h1 className="phase-title">A conexão caiu</h1>
      <p className="phase-lead" role="status">Nada se perdeu. Tentando voltar pro jogo…</p>
      <button type="button" className="cml-btn cml-btn--accent" onClick={retry}>Tentar agora</button>
    </Table>
  )
}
