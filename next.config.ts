import type { NextConfig } from 'next'
import withSerwistInit from '@serwist/next'

const isDev = process.env.NODE_ENV === 'development'

const baseConfig: NextConfig = {
  // Turbopack silenciado — webpack config do Serwist só ativa em build
  ...(isDev ? { turbopack: {} } : {}),
}

// Em dev, bypassa o wrapper do Serwist para não conflitar com Turbopack
export default isDev
  ? baseConfig
  : withSerwistInit({ swSrc: 'app/sw.ts', swDest: 'public/sw.js' })(baseConfig)
