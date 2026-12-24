import type { NextConfig } from 'next'
import withSerwistInit from '@serwist/next'
import { networkInterfaces } from 'os'

const isDev = process.env.NODE_ENV === 'development'

// Detecta o(s) IP(s) da rede local automaticamente a cada start do servidor,
// em vez de fixar um IP na mão — o roteador reatribui IP por DHCP de vez em
// quando, e um IP fixo desatualizado faz o allowedDevOrigins abaixo voltar a
// bloquear silenciosamente quem acessa pelo IP novo (o mesmo sintoma de
// "não consegue entrar" que já vimos: HTML carrega, JS nunca hidrata).
function getLanIPs(): string[] {
  const ips: string[] = []
  for (const ifaces of Object.values(networkInterfaces())) {
    for (const iface of ifaces ?? []) {
      if (iface.family === 'IPv4' && !iface.internal) ips.push(iface.address)
    }
  }
  return ips
}

const baseConfig: NextConfig = {
  turbopack: {},
  // O selo de dev tools do próprio Next.js (canto da tela) tem prioridade de
  // toque sobre o conteúdo da página em telas pequenas — atrapalhava testar
  // em celular. Desliga só o indicador visual; erros de compilação/hydration
  // continuam aparecendo normalmente.
  devIndicators: false,
  // Sem isso, o Next.js bloqueia os recursos de dev (JS, HMR) quando a
  // página é acessada por um IP que não seja localhost — é exatamente o
  // caso de testar pelo celular via IP da rede local. Sem o JS carregado,
  // a página aparenta funcionar (HTML inicial) mas nenhum botão responde,
  // porque o React nunca termina de hidratar. Detectado automaticamente
  // (getLanIPs) pra não depender de atualizar isso na mão toda vez que o
  // DHCP muda o IP.
  allowedDevOrigins: getLanIPs(),
  // Endereço curto pra digitar na TV: abre direto no modo TV. O `?site` é a
  // saída de quem toca em "Voltar pro site".
  redirects: async () => [{
    source: '/',
    has: [{ type: 'host', value: 'camaleaotv.vercel.app' }],
    missing: [{ type: 'query', key: 'site' }],
    destination: '/tv',
    permanent: false,
  }],
}

// Em dev, bypassa o wrapper do Serwist para não conflitar com Turbopack
export default isDev
  ? baseConfig
  : withSerwistInit({ swSrc: 'app/sw.ts', swDest: 'public/sw.js' })(baseConfig)
