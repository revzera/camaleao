'use client'

import dynamic from 'next/dynamic'

// Quem só está entrando não baixa o lobby, e o lobby não baixa a partida.
export const JoinForm = dynamic(() => import('@/components/lobby/join-form').then((m) => m.JoinForm))
export const LobbyRealtime = dynamic(() => import('@/components/lobby/lobby-realtime').then((m) => m.LobbyRealtime))
export const GameScreen = dynamic(() => import('@/components/game/game-screen').then((m) => m.GameScreen))
