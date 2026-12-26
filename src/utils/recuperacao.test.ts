import { describe, it, expect, vi } from 'vitest'
import {
  CHAVE_RECUPERACAO,
  ehErroDeChunk,
  recarregarSemCache,
  recuperarDeChunkQuebrado,
} from './recuperacao'

function ambiente(ultimaRecuperacao: number | null, agora = 1_000_000) {
  const dados = new Map<string, string>()
  if (ultimaRecuperacao !== null) dados.set(CHAVE_RECUPERACAO, String(ultimaRecuperacao))
  return {
    storage: {
      getItem: (k: string) => dados.get(k) ?? null,
      setItem: (k: string, v: string) => { dados.set(k, v) },
    },
    agora: () => agora,
    desregistrarWorkers: vi.fn(async () => {}),
    apagarCaches: vi.fn(async () => {}),
    recarregar: vi.fn(),
  }
}

describe('recuperação de chunk quebrado (cache de versão anterior)', () => {
  it('primeira falha: desregistra worker, apaga caches e recarrega', async () => {
    const amb = ambiente(null)
    await expect(recuperarDeChunkQuebrado(amb)).resolves.toBe(true)
    expect(amb.desregistrarWorkers).toHaveBeenCalledOnce()
    expect(amb.apagarCaches).toHaveBeenCalledOnce()
    expect(amb.recarregar).toHaveBeenCalledOnce()
  })

  it('falha repetida dentro da janela não entra em loop de reload', async () => {
    const amb = ambiente(999_000, 1_000_000)
    await expect(recuperarDeChunkQuebrado(amb)).resolves.toBe(false)
    expect(amb.recarregar).not.toHaveBeenCalled()
  })

  it('depois da janela, pode recuperar de novo', async () => {
    const amb = ambiente(0, 1_000_000)
    await expect(recuperarDeChunkQuebrado(amb)).resolves.toBe(true)
    expect(amb.recarregar).toHaveBeenCalledOnce()
  })

  it('reload manual sempre sai do cache, mesmo se worker/cache falharem', async () => {
    const amb = ambiente(999_999)
    amb.desregistrarWorkers.mockRejectedValue(new Error('sem worker'))
    amb.apagarCaches.mockRejectedValue(new Error('sem cache'))
    await recarregarSemCache(amb)
    expect(amb.recarregar).toHaveBeenCalledOnce()
  })

  it('reconhece erro de chunk e não confunde com erro de renderização', () => {
    expect(ehErroDeChunk(new Error('Failed to fetch dynamically imported module: https://x/Step9Review-abc.js'))).toBe(true)
    expect(ehErroDeChunk(new TypeError("Cannot read properties of undefined (reading 'dex')"))).toBe(false)
  })
})
