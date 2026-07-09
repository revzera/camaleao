'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { usePathname } from 'next/navigation'
import { getAblyClient } from '@/lib/realtime/client'

interface AblyEvent {
  id: string
  ts: number
  name: string
  data: unknown
}

interface ApiRoute {
  method: 'GET' | 'POST'
  path: string
  description: string
  defaultBody?: string
}

const API_ROUTES: { group: string; routes: ApiRoute[] }[] = [
  {
    group: 'Salas',
    routes: [
      { method: 'POST', path: '/api/rooms', description: 'Criar sala', defaultBody: '{"nick":"DevUser"}' },
      { method: 'GET', path: '/api/rooms/:code', description: 'Estado público da sala' },
      { method: 'POST', path: '/api/rooms/:code/join', description: 'Entrar na sala', defaultBody: '{"nick":"DevUser"}' },
      { method: 'POST', path: '/api/rooms/:code/start', description: 'Iniciar jogo', defaultBody: '{"modeId":"word-hint","winRule":"IMPOSTOR_VOTED_LOSES","contentSource":"library"}' },
    ],
  },
  {
    group: 'Jogos',
    routes: [
      { method: 'GET', path: '/api/games/:id', description: 'Estado público do jogo' },
      { method: 'GET', path: '/api/games/:id/me', description: 'Meu card secreto' },
      { method: 'GET', path: '/api/games/:id/my-vote', description: 'Meu voto atual' },
      { method: 'POST', path: '/api/games/:id/clue', description: 'Enviar dica', defaultBody: '{"text":"exemplo"}' },
      { method: 'POST', path: '/api/games/:id/next-phase', description: 'Avançar fase (host)', defaultBody: '{}' },
      { method: 'POST', path: '/api/games/:id/vote', description: 'Votar', defaultBody: '{"targetId":"PLAYER_ID"}' },
      { method: 'POST', path: '/api/games/:id/guess', description: 'Palpite impostor (regra B)', defaultBody: '{"guess":"palavra"}' },
      { method: 'POST', path: '/api/games/:id/reset', description: 'Resetar para lobby', defaultBody: '{}' },
    ],
  },
  {
    group: 'Auth / Realtime',
    routes: [
      { method: 'GET', path: '/api/ably/token', description: 'Token Ably (auth)' },
      { method: 'GET', path: '/api/auth/session', description: 'Sessão Auth.js' },
    ],
  },
]

const METHOD_COLOR: Record<string, string> = {
  GET: '#22c55e',
  POST: '#0099ff',
}

const STATUS_COLOR = (s: number) =>
  s >= 500 ? '#ff5577' : s >= 400 ? '#f59e0b' : s >= 200 ? '#22c55e' : '#888'

export function DevPanel() {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<'events' | 'routes'>('events')
  const [events, setEvents] = useState<AblyEvent[]>([])
  const pathname = usePathname()
  const unsubRef = useRef<(() => void) | null>(null)

  // Ferramenta de debug de desktop — em tela de toque (celular testando via
  // LAN) ela só atrapalha: o botão flutuante fixo pode ficar em cima de
  // controles reais do jogo. Não existe no build de produção mesmo (ver
  // guard NODE_ENV mais abaixo), isso é só pra não vazar em dev via mobile.
  const [isTouch, setIsTouch] = useState(false)
  useEffect(() => {
    setTimeout(() => setIsTouch(window.matchMedia('(pointer: coarse)').matches), 0)
  }, [])

  // IDs de contexto extraídos da URL e dos eventos
  const roomCode = pathname?.match(/\/room\/([A-Z0-9]+)/i)?.[1]?.toUpperCase()
  const [activeGameId, setActiveGameId] = useState<string | null>(null)

  // Extrai gameId do evento game:started
  useEffect(() => {
    const t = setTimeout(() => {
      for (const e of events) {
        if (e.name === 'game:started') {
          const d = e.data as { gameId?: string } | null
          if (d?.gameId) { setActiveGameId(d.gameId); break }
        }
      }
    }, 0)
    return () => clearTimeout(t)
  }, [events])

  // Estado da aba Rotas
  const [selectedRoute, setSelectedRoute] = useState<ApiRoute | null>(null)
  const [reqBody, setReqBody] = useState('{}')
  const [response, setResponse] = useState<{
    url: string; status: number; ok: boolean; data: unknown; ms: number
  } | null>(null)
  const [executing, setExecuting] = useState(false)

  const addEvent = useCallback((name: string, data: unknown) => {
    setEvents((prev) => [
      { id: `${Date.now()}-${Math.random()}`, ts: Date.now(), name, data },
      ...prev.slice(0, 99),
    ])
  }, [])

  // Assina canal Ably
  useEffect(() => {
    if (unsubRef.current) { unsubRef.current(); unsubRef.current = null }
    if (!roomCode) return
    const client = getAblyClient()
    const channel = client.channels.get(`room:${roomCode}`)
    const handler = (msg: import('ably').InboundMessage) =>
      addEvent(msg.name ?? '(sem nome)', msg.data)
    channel.subscribe(handler)
    setTimeout(() => addEvent('⚡ conectado', { channel: `room:${roomCode}` }), 0)
    unsubRef.current = () => channel.unsubscribe(handler)
    return () => { unsubRef.current?.(); unsubRef.current = null }
  }, [roomCode, addEvent])

  function resolveUrl(path: string): string {
    return path
      .replace(':code', roomCode ?? '[code]')
      .replace(':id', activeGameId ?? '[id]')
  }

  function selectRoute(route: ApiRoute) {
    if (selectedRoute?.path === route.path && selectedRoute.method === route.method) {
      setSelectedRoute(null)
      setResponse(null)
      return
    }
    setSelectedRoute(route)
    setReqBody(route.defaultBody ?? '{}')
    setResponse(null)
  }

  async function execute(route: ApiRoute) {
    const url = resolveUrl(route.path)
    const start = Date.now()
    setExecuting(true)
    setResponse(null)
    try {
      const res = await fetch(url, {
        method: route.method,
        headers: route.method === 'POST' ? { 'Content-Type': 'application/json' } : undefined,
        body: route.method === 'POST' ? reqBody : undefined,
      })
      const data = await res.json().catch(() => null)
      setResponse({ url, status: res.status, ok: res.ok, data, ms: Date.now() - start })
    } catch (err) {
      setResponse({ url, status: 0, ok: false, data: { error: String(err) }, ms: Date.now() - start })
    } finally {
      setExecuting(false)
    }
  }

  if (process.env.NODE_ENV === 'production') return null
  if (isTouch) return null

  return (
    <>
      {/* Botão flutuante */}
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          position: 'fixed', bottom: 20, right: 20, zIndex: 9999,
          background: open ? '#0099ff' : '#1c1c1c',
          border: '1px solid #333', borderRadius: 100,
          padding: '6px 14px', fontSize: '12px', fontWeight: 600,
          color: open ? '#fff' : '#999', cursor: 'pointer',
          letterSpacing: '0.06em', boxShadow: '0 2px 12px rgba(0,0,0,0.5)',
          transition: 'all 0.15s', display: 'flex', alignItems: 'center', gap: 6,
        }}
      >
        {events.length > 0 && !open && (
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
        )}
        DEV
      </button>

      {/* Painel */}
      {open && (
        <div style={{
          position: 'fixed', bottom: 60, right: 20, zIndex: 9998,
          width: 360, maxHeight: '78vh',
          background: '#111', border: '1px solid #262626', borderRadius: 16,
          display: 'flex', flexDirection: 'column',
          boxShadow: '0 8px 40px rgba(0,0,0,0.7)', overflow: 'hidden',
          fontFamily: 'monospace',
        }}>
          {/* Header */}
          <div style={{ padding: '10px 14px', borderBottom: '1px solid #1a1a1a', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            <span style={{ fontSize: '12px', color: '#fff', fontWeight: 700, letterSpacing: '0.08em' }}>DEV TOOLS</span>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              {roomCode && (
                <span style={{ fontSize: '10px', color: '#0099ff', background: '#0099ff15', padding: '2px 8px', borderRadius: 100 }}>
                  {roomCode}
                </span>
              )}
              {activeGameId && (
                <span style={{ fontSize: '10px', color: '#22c55e', background: '#22c55e15', padding: '2px 8px', borderRadius: 100 }}>
                  game:{activeGameId.slice(-6)}
                </span>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', borderBottom: '1px solid #1a1a1a', flexShrink: 0 }}>
            {(['events', 'routes'] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} style={{
                flex: 1, padding: '7px 8px', fontSize: '11px', fontWeight: 600,
                letterSpacing: '0.06em', textTransform: 'uppercase',
                background: 'transparent', border: 'none', cursor: 'pointer',
                color: tab === t ? '#fff' : '#555',
                borderBottom: tab === t ? '2px solid #0099ff' : '2px solid transparent',
                transition: 'all 0.1s',
              }}>
                {t === 'events' ? `Eventos${events.length ? ` (${events.length})` : ''}` : 'Rotas'}
              </button>
            ))}
          </div>

          {/* ── Aba: Eventos ── */}
          {tab === 'events' && (
            <div style={{ overflowY: 'auto', flex: 1 }}>
              {!roomCode && (
                <p style={{ padding: '16px', fontSize: '11px', color: '#555', textAlign: 'center' }}>
                  Entre em uma sala para ver eventos.
                </p>
              )}
              {events.length === 0 && roomCode && (
                <p style={{ padding: '16px', fontSize: '11px', color: '#555', textAlign: 'center' }}>
                  Aguardando eventos...
                </p>
              )}
              {events.map((e) => (
                <div key={e.id} style={{ padding: '7px 12px', borderBottom: '1px solid #1a1a1a' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', color: '#0099ff', fontWeight: 600 }}>{e.name}</span>
                    <span style={{ fontSize: '10px', color: '#444' }}>
                      {new Date(e.ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>
                  {e.data != null && (
                    <pre style={{ fontSize: '10px', color: '#666', margin: '2px 0 0', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                      {JSON.stringify(e.data, null, 0)}
                    </pre>
                  )}
                </div>
              ))}
              {events.length > 0 && (
                <button onClick={() => setEvents([])} style={{
                  width: '100%', padding: '8px', background: 'transparent',
                  border: 'none', color: '#444', fontSize: '10px', cursor: 'pointer',
                  letterSpacing: '0.06em',
                }}>
                  LIMPAR
                </button>
              )}
            </div>
          )}

          {/* ── Aba: Rotas ── */}
          {tab === 'routes' && (
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
              {/* Lista de rotas */}
              <div style={{ overflowY: 'auto', flex: 1 }}>
                {API_ROUTES.map((group) => (
                  <div key={group.group}>
                    <p style={{ padding: '7px 12px 3px', fontSize: '9px', fontWeight: 700, color: '#444', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                      {group.group}
                    </p>
                    {group.routes.map((r) => {
                      const isSelected = selectedRoute?.path === r.path && selectedRoute.method === r.method
                      const resolved = resolveUrl(r.path)
                      const hasUnresolved = resolved.includes('[')
                      return (
                        <button
                          key={`${r.method}:${r.path}`}
                          onClick={() => selectRoute(r)}
                          style={{
                            width: '100%', display: 'flex', alignItems: 'flex-start', gap: 8,
                            padding: '7px 12px', background: isSelected ? '#0099ff0d' : 'transparent',
                            border: 'none', borderBottom: '1px solid #141414',
                            cursor: 'pointer', textAlign: 'left',
                            borderLeft: isSelected ? '2px solid #0099ff' : '2px solid transparent',
                            transition: 'all 0.1s',
                          }}
                        >
                          <span style={{
                            fontSize: '9px', fontWeight: 700, minWidth: 30, paddingTop: 2,
                            color: METHOD_COLOR[r.method] ?? '#999', letterSpacing: '0.04em',
                          }}>
                            {r.method}
                          </span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{
                              fontSize: '11px', margin: 0, color: hasUnresolved ? '#888' : '#ccc',
                              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                            }}>
                              {resolved}
                            </p>
                            <p style={{ fontSize: '10px', color: '#555', margin: 0 }}>{r.description}</p>
                          </div>
                          {r.method === 'GET' && !hasUnresolved && (
                            <span style={{ fontSize: '12px', color: '#333', paddingTop: 1 }}>▶</span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                ))}
              </div>

              {/* Painel de execução (aparece ao selecionar) */}
              {selectedRoute && (
                <div style={{
                  borderTop: '1px solid #1e1e1e', background: '#0d0d0d',
                  padding: '10px 12px', flexShrink: 0,
                  maxHeight: '220px', overflowY: 'auto',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontSize: '10px', color: '#555' }}>
                      <span style={{ color: METHOD_COLOR[selectedRoute.method] }}>{selectedRoute.method}</span>
                      {' '}{resolveUrl(selectedRoute.path)}
                    </span>
                    <button onClick={() => { setSelectedRoute(null); setResponse(null) }} style={{
                      background: 'none', border: 'none', color: '#444', cursor: 'pointer', fontSize: '12px', padding: '0 2px',
                    }}>✕</button>
                  </div>

                  {selectedRoute.method === 'POST' && (
                    <textarea
                      value={reqBody}
                      onChange={(e) => setReqBody(e.target.value)}
                      rows={3}
                      style={{
                        width: '100%', background: '#141414', border: '1px solid #222',
                        borderRadius: 6, padding: '6px 8px', fontSize: '11px',
                        color: '#ccc', outline: 'none', resize: 'vertical',
                        fontFamily: 'monospace', boxSizing: 'border-box', marginBottom: 6,
                      }}
                    />
                  )}

                  <button
                    onClick={() => execute(selectedRoute)}
                    disabled={executing || resolveUrl(selectedRoute.path).includes('[')}
                    style={{
                      width: '100%', background: '#0099ff', border: 'none', borderRadius: 6,
                      padding: '6px 10px', fontSize: '11px', fontWeight: 600, color: '#fff',
                      cursor: executing || resolveUrl(selectedRoute.path).includes('[') ? 'not-allowed' : 'pointer',
                      opacity: executing || resolveUrl(selectedRoute.path).includes('[') ? 0.5 : 1,
                      letterSpacing: '0.04em', marginBottom: response ? 8 : 0,
                    }}
                  >
                    {executing ? 'Executando...' : resolveUrl(selectedRoute.path).includes('[') ? 'Falta contexto (entre em uma sala)' : '▶ Executar'}
                  </button>

                  {response && (
                    <div>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 4 }}>
                        <span style={{
                          fontSize: '10px', fontWeight: 700,
                          color: STATUS_COLOR(response.status),
                          background: `${STATUS_COLOR(response.status)}18`,
                          padding: '1px 6px', borderRadius: 4,
                        }}>
                          {response.status || 'ERR'}
                        </span>
                        <span style={{ fontSize: '10px', color: '#444' }}>{response.ms}ms</span>
                      </div>
                      <pre style={{
                        fontSize: '10px', color: response.ok ? '#aaa' : '#ff8888',
                        margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-all',
                        maxHeight: 120, overflowY: 'auto',
                        background: '#111', borderRadius: 6, padding: '6px 8px',
                      }}>
                        {JSON.stringify(response.data, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </>
  )
}
