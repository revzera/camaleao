'use client'

import { useMemo, useState } from 'react'
import { whoAmICharacters } from '@/lib/game/content/library/who-am-i'

// Guard de produção fica em app/dev/layout.tsx (server-side, roda antes
// desta página renderizar).

// Página de auditoria dev-only: lista todo mundo da biblioteca do Quem Sou
// Eu? com a foto, pra bater o olho rápido em quem está com imagem quebrada
// ou ruim. Diferente do resto do app, aqui um erro de carregamento é
// mostrado explicitamente (não cai pro avatar com inicial) — o ponto é
// justamente achar essas falhas, não escondê-las.
function CharacterCard({ name, image }: { name: string; image: string }) {
  const [status, setStatus] = useState<'loading' | 'ok' | 'error'>('loading')

  return (
    <div
      style={{
        border: `2.5px solid ${status === 'error' ? 'var(--color-tomato)' : 'var(--color-ink)'}`,
        borderRadius: 14,
        background: 'var(--color-paper)',
        boxShadow: 'var(--shadow-hard-sm)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ position: 'relative', width: '100%', aspectRatio: '3 / 4', background: 'var(--color-paper-2)' }}>
        {status === 'error' && (
          <div
            style={{
              position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', gap: 6, background: 'rgba(225,75,51,0.12)', textAlign: 'center', padding: 10,
            }}
          >
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 12, color: 'var(--color-tomato)' }}>
              IMAGEM QUEBRADA
            </span>
          </div>
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={name}
          onLoad={() => setStatus('ok')}
          onError={() => setStatus('error')}
          style={{
            width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center', display: 'block',
            opacity: status === 'error' ? 0 : 1,
          }}
        />
      </div>
      <div style={{ padding: '8px 10px' }}>
        <p style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: 'var(--color-ink)', lineHeight: 1.25 }}>
          {name}
        </p>
      </div>
    </div>
  )
}

export default function DevCharactersPage() {
  const total = whoAmICharacters.length

  const sorted = useMemo(
    () => [...whoAmICharacters].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    [],
  )

  return (
    <main style={{ minHeight: '100dvh', background: 'var(--color-paper)', padding: '24px 18px 60px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, color: 'var(--color-ink)', margin: '0 0 4px' }}>
          Biblioteca — Quem Sou Eu?
        </h1>
        <p style={{ margin: '0 0 20px', fontSize: 14, color: 'var(--color-ink-soft)', fontWeight: 500 }}>
          {total} personagens. Cards com borda vermelha e &ldquo;IMAGEM QUEBRADA&rdquo; falharam ao carregar a foto.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
            gap: 14,
          }}
        >
          {sorted.map((c) => (
            <CharacterCard key={c.name} name={c.name} image={c.image} />
          ))}
        </div>
      </div>
    </main>
  )
}
