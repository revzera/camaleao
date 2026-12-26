import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import { neonConfig } from '@neondatabase/serverless'

// No GitHub o banco é um Postgres descartável, atrás de um tradutor de WebSocket.
const proxy = process.env.NEON_WSPROXY
if (proxy) {
  neonConfig.wsProxy = () => `${proxy}/v1`
  neonConfig.useSecureWebSocket = false
  neonConfig.pipelineConnect = false
  neonConfig.pipelineTLS = false
}

// Sem test.globals no config, o auto-cleanup do @testing-library/react não
// se registra sozinho (ele depende de um `afterEach` global disponível) —
// sem isso, cada teste de componente deixava o anterior montado no mesmo
// document, e getByRole/getByText passavam a bater em elementos de outros
// testes ("Found multiple elements").
afterEach(cleanup)
