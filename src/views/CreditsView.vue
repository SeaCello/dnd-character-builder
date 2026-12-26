<script setup lang="ts">
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
</script>
<template>
  <section class="max-w-2xl mx-auto py-12" aria-labelledby="credits-heading">
    <h2 id="credits-heading" class="text-3xl font-bold text-amber-500 mb-8">{{ t('credits.title') }}</h2>
    <div class="space-y-6 text-stone-300">
      <div class="bsc-card border border-stone-700 rounded-lg">
        <h3 class="font-gothic text-amber-400 mb-2">{{ t('credits.srd521Title') }}</h3>
        <blockquote class="text-sm text-stone-400 border-l-2 border-stone-600 pl-4">
          {{ t('credits.srdAttribution') }}
        </blockquote>
      </div>
      <div class="bsc-card border border-stone-700 rounded-lg">
        <h3 class="font-gothic text-amber-400 mb-2">Brainstorm Club</h3>
        <p class="text-sm text-stone-400">
          Fork of the D&amp;D Character Builder by Brainstorm Club / fullo, MIT License.
          <a href="https://github.com/Brainstorm-Club/dnd-character-builder" target="_blank" rel="noopener noreferrer" class="text-amber-400 hover:text-amber-300">github.com/Brainstorm-Club/dnd-character-builder</a>
        </p>
      </div>
    </div>
    <div class="mt-8">
      <router-link to="/" class="text-amber-400 hover:text-amber-300 transition-colors">&larr; {{ t('nav.home') }}</router-link>
    </div>
  </section>
</template>
