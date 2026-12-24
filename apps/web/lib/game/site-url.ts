/** Endereço que vai no QR code: o mesmo por onde a TV entrou. */
export function siteUrlOf(host: string | null): string {
  const h = host ?? 'localhost:8000'
  return process.env.NEXT_PUBLIC_APP_URL ?? `${/^(localhost|127\.)/.test(h) ? 'http' : 'https'}://${h}`
}
