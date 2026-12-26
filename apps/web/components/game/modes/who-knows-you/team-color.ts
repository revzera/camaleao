/** Uma cor por time, do sorteio ao pódio. São claras de propósito: aparecem
 *  bem na mesa azul e não se confundem com as cores fortes das pessoas. */
export const TEAM_COLORS = [
  '#FFF07A', '#FFB7DC', '#A9F5A0', '#D3C4FF', '#FFC27A', '#93F1FF',
  '#F7F1DC', '#D6F04A', '#FFB3AC', '#74F2CC', '#F0A9FF', '#BFD3EA',
]

export function teamColor(teamId: string): string {
  const n = Number(teamId.match(/\d+/)?.[0] ?? 1)
  return TEAM_COLORS[(n - 1 + TEAM_COLORS.length) % TEAM_COLORS.length]
}
