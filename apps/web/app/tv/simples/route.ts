import { SIMPLE_PAGE } from './page-html'

export const dynamic = 'force-static'

export function GET() {
  return new Response(SIMPLE_PAGE, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}
