// WSG 3.8: Lazy-load non-active locale — only import the detected language on startup
import { createI18n } from 'vue-i18n'

// Interface só em inglês e português: qualquer outro idioma cai no inglês.
const detectedLocale = navigator.language.startsWith('pt') ? 'pt' : 'en'

// Start loading the active locale immediately (non-blocking)
const activeMessagesPromise = detectedLocale === 'pt'
  ? import('./locales/pt.json').then(m => m.default)
  : import('./locales/en.json').then(m => m.default)

// Create i18n with empty messages — populated before app mount via initI18n()
const i18n = createI18n({
  legacy: false,
  locale: detectedLocale,
  fallbackLocale: 'en',
  messages: {},
  missingWarn: false,
  fallbackWarn: false,
})

/**
 * Initialize i18n with the detected locale's messages.
 * Must be called (and awaited) before app.mount().
 */
export async function initI18n(): Promise<void> {
  const messages = await activeMessagesPromise
  i18n.global.setLocaleMessage(detectedLocale, messages)
  // Re-enable warnings now that messages are loaded
  i18n.global.missingWarn = true
  i18n.global.fallbackWarn = true
}

/**
 * Lazy-load a locale's messages if not already available.
 * Call this when the user switches language.
 */
export async function loadLocale(locale: string): Promise<void> {
  if (i18n.global.availableLocales.includes(locale)) return
  // 'it' continua carregável (it.json não foi apagado), mas não é mais
  // oferecido na interface: o seletor só mostra português e inglês.
  const messages = locale === 'pt'
    ? (await import('./locales/pt.json')).default
    : locale === 'it'
      ? (await import('./locales/it.json')).default
      : (await import('./locales/en.json')).default
  i18n.global.setLocaleMessage(locale, messages)
}

export default i18n
