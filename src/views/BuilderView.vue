<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAppStore, STEP_KEYS } from '@/stores/app'
import { useCharacterStore, migrateCharacter } from '@/stores/character'
import { ensureStepData } from '@/data'
import StepNavigation from '@/components/layout/StepNavigation.vue'
import AsyncStep from '@/components/layout/AsyncStep.vue'

const { t } = useI18n()
const appStore = useAppStore()
const characterStore = useCharacterStore()

// WSG 3.8: Preload data for current step when builder opens (for returning users past Step 1)
onMounted(async () => {
  // Personagem salvo por versão antiga pode voltar do localStorage sem
  // campos novos: completa os padrões antes de qualquer etapa renderizar.
  migrateCharacter(characterStore.character)
  characterStore.character.variant = 'dnd2024'
  appStore.clampStepToProgress(characterStore.character)
  const variant = characterStore.character.variant
  if (variant) {
    try {
      await ensureStepData(variant, appStore.currentStep)
    } catch {
      // Sem os dados a etapa ainda abre (AsyncStep mostra o erro dela se o
      // chunk também falhar); um rejeição não tratada aqui só sujava o
      // console e não ajudava ninguém.
      validationMessage.value = t('common.dataLoadError')
    }
  }
})

// WSG 3.8: Defer loading of non-critical resources — lazy load wizard steps.
// Quem carrega é o AsyncStep, que mostra carregando/erro com tentar de novo:
// um defineAsyncComponent puro deixava a área vazia se o chunk falhasse
// (cache antigo no celular) ou a etapa lançasse erro ao renderizar.
const stepLoaders = [
  // Abilities come before race: the level chosen here decides which
  // subclasses the class step can offer.
  () => import('@/components/steps/Step4Abilities.vue'),
  () => import('@/components/steps/Step2Race.vue'),
  () => import('@/components/steps/Step3Class.vue'),
  () => import('@/components/steps/Step5Background.vue'),
  () => import('@/components/steps/Step6Equipment.vue'),
  () => import('@/components/steps/Step7Spells.vue'),
  () => import('@/components/steps/Step8Details.vue'),
  () => import('@/components/steps/Step9Review.vue'),
]

const stepKeys = STEP_KEYS

// ─── Step Validation ──────────────────────────────────────────────────────
const validationMessage = ref('')
const isLoadingStep = ref(false)

/** Returns whether the current step has all required data filled in */
const isCurrentStepValid = computed((): boolean => {
  const char = characterStore.character
  switch (appStore.currentStep) {
    case 1: return !!char.race
    case 2: return !!char.className
    case 3: return !!char.background
    default: return true
  }
})

/** Map step index to validation i18n key */
function validationKey(step: number): string {
  switch (step) {
    case 1: return 'validation.selectRace'
    case 2: return 'validation.selectClass'
    case 3: return 'validation.selectBackground'
    default: return 'validation.completeStep'
  }
}

async function tryNextStep() {
  if (!isCurrentStepValid.value) {
    validationMessage.value = t(validationKey(appStore.currentStep))
    return
  }
  validationMessage.value = ''

  // WSG 3.8: Load only the data the next step needs before transitioning
  const nextStep = appStore.currentStep + 1
  const variant = characterStore.character.variant
  if (variant) {
    isLoadingStep.value = true
    try {
      await ensureStepData(variant, nextStep)
    } catch {
      // Fica onde está, com o aviso: avançar sem dados mostraria a próxima
      // etapa pela metade. Tocar em Avançar de novo tenta outra vez (a
      // promessa rejeitada não fica cacheada em ensureStepData).
      validationMessage.value = t('common.dataLoadError')
      return
    } finally {
      isLoadingStep.value = false
    }
  }
  appStore.nextStep()
}

async function goPrevStep() {
  validationMessage.value = ''
  const prevStep = appStore.currentStep - 1
  const variant = characterStore.character.variant
  if (variant) {
    try {
      await ensureStepData(variant, prevStep)
    } catch {
      // Voltar nunca pode travar: é a saída de qualquer etapa quebrada.
    }
  }
  appStore.prevStep()
}
</script>

<template>
  <div class="max-w-4xl mx-auto">
    <StepNavigation />

    <!-- Live region for screen readers announcing step changes -->
    <div class="sr-only" aria-live="polite" aria-atomic="true">
      {{ t('common.stepProgress', { current: appStore.currentStep + 1, total: appStore.totalSteps }) }}:
      {{ t(`steps.${stepKeys[appStore.currentStep]}`) }}
    </div>

    <KeepAlive>
      <AsyncStep :key="appStore.currentStep" :loader="stepLoaders[appStore.currentStep]!" />
    </KeepAlive>

    <!-- Validation warning.
         Anche qui .bsc-alert non calza: è un filetto rosso a sinistra su fondo
         neutro, mentre questo è un pannello ambrato con bordo pieno, e l'ambra
         è ciò che dice "avviso". Il DS non ha un .bsc-alert--warn: finché non
         c'è, adottarlo significherebbe perdere il colore semantico. -->
    <div
      v-if="validationMessage"
      class="mt-4 p-3 bg-amber-900/30 border border-amber-700 text-amber-300 rounded-lg text-sm flex items-center gap-2"
      role="alert"
    >
      <span aria-hidden="true">⚠️</span>
      {{ validationMessage }}
    </div>

    <nav class="flex justify-between mt-8" :aria-label="t('common.stepProgress', { current: appStore.currentStep + 1, total: appStore.totalSteps })">
      <!--
        .bsc-btn del design system: px-6/py-2, rounded, cursor e transizione
        erano già identici ai suoi, quindi spariscono. Non uso --outline
        perché è trasparente con bordo e al passaggio si riempie di rosso
        mattone: qui il pulsante è pieno e grigio, e restare com'è è il punto.
      -->
      <button
        v-if="appStore.currentStep > 0"
        @click="goPrevStep"
        :disabled="isLoadingStep"
        class="bsc-btn bg-stone-700 hover:bg-stone-600 border-stone-700 hover:border-stone-600 text-stone-200 disabled:opacity-50 disabled:cursor-wait"
        :aria-label="`${t('common.back')}: ${t(`steps.${stepKeys[appStore.currentStep - 1]}`)}`"
      >
        {{ t('common.back') }}
      </button>
      <div v-else></div>

      <!--
        Il colore resta l'oro dell'app (il DS userebbe il rosso mattone): la
        scelta del marchio non si decide qui. Il bordo va tinto insieme al
        fondo, perché .bsc-btn ne ha uno da 2px dello stesso colore.
      -->
      <button
        v-if="appStore.currentStep < appStore.totalSteps - 1"
        @click="tryNextStep"
        :disabled="isLoadingStep"
        class="bsc-btn bg-amber-600 border-amber-600 text-stone-900 disabled:cursor-wait"
        :class="isCurrentStepValid && !isLoadingStep
          ? 'hover:bg-amber-500 hover:border-amber-500'
          : 'opacity-60 hover:bg-amber-600 hover:border-amber-600'"
        :aria-label="`${t('common.next')}: ${t(`steps.${stepKeys[appStore.currentStep + 1]}`)}`"
        :aria-disabled="!isCurrentStepValid || isLoadingStep"
      >
        <!-- Niente <span> di servizio attorno a rotella e testo: .bsc-btn è
             già inline-flex con lo stesso gap, quindi li allinea da sé. -->
        <svg v-if="isLoadingStep" class="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        {{ t('common.next') }}
      </button>
    </nav>
  </div>
</template>

<style scoped>
/* Vedi App.vue: .bsc-btn si solleva di 1px al passaggio del mouse senza
   guardia prefers-reduced-motion (WSG 2.16). Toppa locale in attesa che il
   submodule del design system la incorpori. */
@media (prefers-reduced-motion: reduce) {
  .bsc-btn,
  .bsc-btn:hover,
  .bsc-btn:active {
    transition: none;
    transform: none;
  }
}
</style>
