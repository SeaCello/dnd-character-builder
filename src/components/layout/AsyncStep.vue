<script setup lang="ts">
import { onErrorCaptured, onMounted, ref, shallowRef, type Component } from 'vue'
import { useI18n } from 'vue-i18n'

/**
 * Uma etapa do criador carregada sob demanda, com rede de segurança.
 *
 * Antes as etapas eram `defineAsyncComponent` puros dentro de KeepAlive, sem
 * loading nem error boundary: se o chunk da etapa falhasse ao baixar (cache
 * antigo do service worker no celular depois de uma publicação, rede caindo
 * no meio) ou o componente lançasse um erro ao renderizar (personagem salvo
 * antigo, sem campos novos), a área da etapa ficava vazia e só sobrava a
 * navegação com o botão Voltar — sem explicação e sem saída.
 *
 * Aqui os três estados são explícitos: carregando, erro (com tentar de novo
 * e recarregar a página) e a etapa em si. Recarregar importa porque um chunk
 * com hash velho não volta com retry: só uma página nova, já sob o service
 * worker novo, pede os arquivos certos. O personagem vive no localStorage,
 * então recarregar não perde nada.
 */
const props = defineProps<{
  loader: () => Promise<{ default: Component } | Component>
}>()

const { t } = useI18n()

const component = shallowRef<Component | null>(null)
const loading = ref(true)
const failed = ref(false)
// Remonta a etapa a cada tentativa: um erro de renderização deixa a árvore
// quebrada, e só trocar `failed` de volta reusaria a instância morta.
const attempt = ref(0)

async function load() {
  loading.value = true
  failed.value = false
  try {
    const mod = await props.loader()
    component.value = (mod as { default?: Component }).default ?? (mod as Component)
  } catch (error) {
    console.error('Falha ao carregar a etapa:', error)
    failed.value = true
  } finally {
    loading.value = false
  }
}

function retry() {
  attempt.value += 1
  void load()
}

function reloadPage() {
  window.location.reload()
}

// Erro de runtime dentro da etapa (render, setup, watcher): vira o mesmo
// painel de erro em vez de uma área vazia.
onErrorCaptured((error) => {
  console.error('Erro dentro da etapa:', error)
  failed.value = true
  loading.value = false
  return false
})

onMounted(load)
</script>

<template>
  <div
    v-if="failed"
    class="mt-4 p-6 bg-amber-900/30 border border-amber-700 rounded-lg text-center"
    role="alert"
    data-testid="step-load-error"
  >
    <h2 class="text-xl font-bold text-amber-400 font-gothic mb-2">{{ t('common.stepLoadErrorTitle') }}</h2>
    <p class="text-amber-200 text-sm mb-4">{{ t('common.stepLoadErrorText') }}</p>
    <div class="flex flex-wrap justify-center gap-3">
      <button
        type="button"
        class="bsc-btn bg-amber-600 border-amber-600 text-stone-900 hover:bg-amber-500 hover:border-amber-500 cursor-pointer"
        data-testid="step-retry"
        @click="retry"
      >
        {{ t('common.retry') }}
      </button>
      <button
        type="button"
        class="bsc-btn bg-stone-700 hover:bg-stone-600 border-stone-700 hover:border-stone-600 text-stone-200 cursor-pointer"
        data-testid="step-reload"
        @click="reloadPage"
      >
        {{ t('common.reloadPage') }}
      </button>
    </div>
  </div>
  <div
    v-else-if="loading || !component"
    class="mt-4 p-6 text-center text-stone-400"
    role="status"
    aria-live="polite"
    data-testid="step-loading"
  >
    <svg class="animate-spin h-6 w-6 mx-auto mb-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
    {{ t('common.stepLoading') }}
  </div>
  <component :is="component" v-else :key="attempt" />
</template>
