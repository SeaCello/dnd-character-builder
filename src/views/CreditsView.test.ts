import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import messaggiEn from '@/i18n/locales/en.json'
import messaggiPt from '@/i18n/locales/pt.json'
import CreditsView from './CreditsView.vue'

/**
 * Fork só D&D 2024 (SRD 5.2.1), interface EN+PT: os créditos são a atribuição
 * CC-BY do SRD 5.2.1 e a licença MIT do projeto original. Nada de SRD 5.1 nem
 * das ambientações removidas (Brancalonia/Apocalisse, Acheron Games).
 */
function pagina(locale: 'en' | 'pt') {
  const i18n = createI18n({
    legacy: false, locale, fallbackLocale: 'en',
    messages: { en: messaggiEn, pt: messaggiPt }, missingWarn: false, fallbackWarn: false,
  })
  return mount(CreditsView, {
    global: { plugins: [i18n], stubs: { RouterLink: { template: '<a><slot /></a>' } } },
  })
}

describe('CreditsView', () => {
  for (const locale of ['en', 'pt'] as const) {
    describe(`interface ${locale}`, () => {
      it('traz a declaração CC-BY do SRD 5.2.1, e só ela', () => {
        const texto = pagina(locale).text()
        expect(texto).toContain('SRD 5.2.1')
        expect(texto).toContain('creativecommons.org/licenses/by/4.0')
        expect(texto).not.toContain('SRD 5.1')
      })

      it('credita o Brainstorm Club sob MIT, com link para o original', () => {
        const wrapper = pagina(locale)
        const texto = wrapper.text()
        expect(texto).toContain('Brainstorm Club')
        expect(texto).toContain('MIT License')
        const links = wrapper.findAll('a').map(a => a.attributes('href'))
        expect(links).toContain('https://github.com/Brainstorm-Club/dnd-character-builder')
      })

      it('não atribui nada às ambientações removidas', () => {
        const texto = pagina(locale).text()
        expect(texto).not.toContain('Acheron Games')
        expect(texto).not.toContain('Brancalonia')
        expect(texto).not.toContain('Apocalisse')
      })
    })
  }
})
