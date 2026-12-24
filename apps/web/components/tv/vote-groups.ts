export interface VoteGroup { targetId: string; voterIds: string[] }

/** Quem votou em cada um: primeiro quem levou, depois do mais votado ao menos. */
export function voteGroups(votes: Record<string, string>, winnerIds: string[]): VoteGroup[] {
  const by = new Map<string, string[]>()
  for (const [voter, target] of Object.entries(votes)) by.set(target, [...(by.get(target) ?? []), voter])
  const rank = (id: string) => (winnerIds.includes(id) ? 0 : 1)
  return [...by].map(([targetId, voterIds]) => ({ targetId, voterIds }))
    .sort((a, b) => rank(a.targetId) - rank(b.targetId) || b.voterIds.length - a.voterIds.length)
}

export interface GroupLayout { font: number; cols: 1 | 2; inline: boolean }

const OPTIONS: GroupLayout[] = [
  ...[30, 27, 24, 21].map((font) => ({ font, cols: 1 as const, inline: false })),
  ...[21, 19].map((font) => ({ font, cols: 2 as const, inline: false })),
]
/** Quase ninguém repetiu o alvo: uma linha por pessoa votada. */
const TIGHT: GroupLayout = { font: 17, cols: 2, inline: true }

/** A maior letra em que a lista cabe em w x h, contando a largura dos nomes. */
export function fitGroups(groups: string[][], w: number, h: number): GroupLayout {
  return OPTIONS.find((o) => {
    const width = (w - (o.cols - 1) * 24) / o.cols
    const heights = groups.map((names) => {
      let rows = 1
      let x = 0
      for (const name of names) {
        const chip = Math.min(name.length, 14) * o.font * 0.62 + o.font * 2.3 + 14
        if (x > 0 && x + chip > width) { rows++; x = 0 }
        x += chip + 8
      }
      return o.font * 1.5 + 8 + rows * (o.font * 1.85 + 16)
    })
    // Em duas colunas os grupos entram aos pares, da esquerda pra direita.
    let total = 0
    for (let i = 0; i < heights.length; i += o.cols) total += Math.max(...heights.slice(i, i + o.cols)) + 14
    return total - 14 <= h
  }) ?? TIGHT
}
