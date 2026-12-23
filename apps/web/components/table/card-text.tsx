/** Texto da carta no maior tamanho que cabe: palavra comprida ou frase longa
 *  encolhe, em vez de quebrar no meio. Só serve dentro de GameCard. */
export function CardText({ children, max = 17 }: { children: string; max?: number }) {
  const longest = Math.max(1, ...children.split(/\s+/).map((w) => w.length))
  const byLength = children.length > 90 ? 7.6 : children.length > 55 ? 9 : children.length > 28 ? 11 : children.length > 14 ? 13.5 : 17
  const size = Math.max(6, Math.min(max, byLength, 80 / (longest * 0.6)))
  return <span style={{ fontSize: `${size.toFixed(1)}cqw` }}>{children}</span>
}
