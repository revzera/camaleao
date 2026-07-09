import type { NextConfig } from 'next'
import withSerwistInit from '@serwist/next'

const isDev = process.env.NODE_ENV === 'development'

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
  // porque o React nunca termina de hidratar. Se o IP da sua rede mudar
  // (DHCP), atualize aqui.
  allowedDevOrigins: ['192.168.1.2'],
}

// Em dev, bypassa o wrapper do Serwist para não conflitar com Turbopack
export default isDev
  ? baseConfig
  : withSerwistInit({ swSrc: 'app/sw.ts', swDest: 'public/sw.js' })(baseConfig)
