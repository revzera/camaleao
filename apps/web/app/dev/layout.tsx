import { notFound } from 'next/navigation'

// Guarda server-side pra toda a árvore /dev/** (páginas de audit/mock
// dev-only). Um `redirect()`/`notFound()` chamado no topo de um client
// component ('use client') roda em avaliação de módulo, não durante o
// render — comportamento não garantido pelo contrato público do Next.js
// entre versões. Um layout de servidor é avaliado por request, então essa
// checagem sempre roda antes de qualquer página filha renderizar.
export default function DevLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === 'production') notFound()
  return children
}
