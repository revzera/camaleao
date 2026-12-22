'use client'

import { createContext, useContext, useMemo, type ReactNode } from 'react'

interface FaceOwner { nick: string; color: string; face?: string | null }

const FacesContext = createContext<Map<string, string>>(new Map())
const keyOf = (nick: string, color: string) => `${color}|${nick}`

/** Diz ao <Avatar> qual rosto cada pessoa da sala escolheu, sem cada tela ter
 *  que repassar isso. */
export function PlayerFaces({ players, children }: { players: FaceOwner[]; children: ReactNode }) {
  const faces = useMemo(
    () => new Map(players.filter((p) => p.face).map((p) => [keyOf(p.nick, p.color), p.face!])),
    [players],
  )
  return <FacesContext.Provider value={faces}>{children}</FacesContext.Provider>
}

export function useChosenFace(nick: string, color: string): string | undefined {
  return useContext(FacesContext).get(keyOf(nick, color))
}
