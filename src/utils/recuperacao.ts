/**
 * Recuperação quando um chunk lazy falha (versão nova publicada).
 *
 * O cenário real de 2026-12-26: publicação incompleta no GitHub Pages fez o
 * service worker novo falhar ao instalar (URLs do precache em 404), então o
 * worker antigo continuou servindo o app velho, cujos chunks com hash já não
 * existiam no servidor. A etapa de revisão caiu no painel de erro e os dois
 * botões pareciam mortos:
 * - "Tentar de novo" repetia o import() da mesma URL, e o navegador devolve
 *   a mesma falha cacheada no mapa de módulos, sem nova requisição;
 * - "Recarregar a página" recarregava, mas o worker antigo servia o mesmo
 *   index.html velho do precache, de volta ao mesmo erro.
 *
 * A saída de verdade é sair do cache quebrado: desregistrar os service
 * workers, apagar as caches da Cache API e recarregar buscando a versão nova
 * da rede. Personagens vivem em localStorage, que isto não toca.
 *
 * A recuperação automática acontece no máximo uma vez por janela de tempo
 * (guardada em sessionStorage): se a versão nova também estiver quebrada, a
 * página mostra o painel de erro em vez de entrar em loop de reload.
 */

export const CHAVE_RECUPERACAO = 'dnd-builder:recuperacao-chunk'
export const JANELA_RECUPERACAO_MS = 5 * 60 * 1000

interface AmbienteRecuperacao {
  storage?: Pick<Storage, 'getItem' | 'setItem'>
  agora?: () => number
  desregistrarWorkers?: () => Promise<unknown>
  apagarCaches?: () => Promise<unknown>
  recarregar?: () => void
}

function ambientePadrao(): Required<AmbienteRecuperacao> {
  return {
    storage: window.sessionStorage,
    agora: () => Date.now(),
    desregistrarWorkers: async () => {
      if (!('serviceWorker' in navigator)) return
      const registros = await navigator.serviceWorker.getRegistrations()
      await Promise.all(registros.map(r => r.unregister()))
    },
    apagarCaches: async () => {
      if (!('caches' in window)) return
      const nomes = await caches.keys()
      await Promise.all(nomes.map(n => caches.delete(n)))
    },
    recarregar: () => window.location.reload(),
  }
}

/** Recarrega fora do cache quebrado: sem worker, sem caches, da rede. */
export async function recarregarSemCache(amb: AmbienteRecuperacao = {}): Promise<void> {
  const a = { ...ambientePadrao(), ...amb }
  try { await a.desregistrarWorkers() } catch { /* segue para o reload */ }
  try { await a.apagarCaches() } catch { /* segue para o reload */ }
  a.recarregar()
}

/**
 * Recuperação automática de chunk que falhou: uma vez por janela.
 * Retorna true se disparou a recuperação, false se já tinha tentado
 * há pouco (aí quem chama mostra o painel de erro, sem loop).
 */
export async function recuperarDeChunkQuebrado(amb: AmbienteRecuperacao = {}): Promise<boolean> {
  const a = { ...ambientePadrao(), ...amb }
  let ultima = 0
  try { ultima = Number(a.storage.getItem(CHAVE_RECUPERACAO)) || 0 } catch { /* sem storage, tenta */ }
  if (a.agora() - ultima < JANELA_RECUPERACAO_MS) return false
  try { a.storage.setItem(CHAVE_RECUPERACAO, String(a.agora())) } catch { /* idem */ }
  await recarregarSemCache(amb)
  return true
}

/** Erro de carregamento de módulo/chunk, em vez de erro de renderização. */
export function ehErroDeChunk(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error)
  return /dynamically imported module|importing a module script failed|failed to fetch|chunkloaderror|loading chunk|module script/i.test(msg)
}
