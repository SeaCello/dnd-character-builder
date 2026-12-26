import { describe, it, expect, beforeAll, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { setActivePinia, createPinia } from 'pinia'
import { useCharacterStore } from '@/stores/character'
import { getClasses, preloadVariantData } from '@/data'
import Step9Review from './Step9Review.vue'

const i18n = createI18n({
  legacy: false,
  locale: 'pt',
  fallbackLocale: 'pt',
  messages: { pt: {} },
  missingWarn: false,
  fallbackWarn: false,
})

function mountReview(classId: string, subclassId: string, level: number) {
  const store = useCharacterStore()
  store.resetCharacter()
  store.character.variant = 'dnd2024'
  store.character.className = classId
  store.character.level = level
  store.syncClassAndLevel()
  store.setSubclass(subclassId)
  return mount(Step9Review, {
    global: {
      plugins: [i18n],
      stubs: { VariantPromo: true, RouterLink: true },
    },
  })
}

describe('Step9Review', () => {
  beforeAll(async () => {
    setActivePinia(createPinia())
    await preloadVariantData('dnd2024')
  })

  beforeEach(() => {
    setActivePinia(createPinia())
  })

  /**
   * Impedisce o retorno do defeito em que o resumo mostrava o nome da
   * subclasse como está nos dados ('Evoker'), enquanto o seletor do passo 3
   * já mostrava traduzido. Interface PT, só subclasses do SRD 5.2.1.
   */
  it('mostra a subclasse em português, como o passo 3', () => {
    const cases: [string, string, string, number][] = [
      ['monk', 'warrior-of-the-open-hand', 'Guerreiro da Mão Aberta', 3],
      ['wizard', 'evoker', 'Evocador', 3],
      ['fighter', 'champion', 'Campeão', 3],
      ['bard', 'college-of-lore', 'Colégio do Conhecimento', 3],
    ]
    for (const [classId, subclassId, expected, level] of cases) {
      setActivePinia(createPinia())
      const wrapper = mountReview(classId, subclassId, level)
      expect(wrapper.text(), subclassId).toContain(expected)
      // E nada do nome cru dos arquivos de jogo
      const raw = getClasses('dnd2024').find(c => c.id === classId)!
        .subclasses.find(s => s.id === subclassId)!.name
      if (raw !== expected) {
        expect(wrapper.text(), `${subclassId}: nome cru`).not.toContain(raw)
      }
    }
  })

  /**
   * I dodici riquadri del riepilogo (sei dati di combattimento, sei
   * caratteristiche) erano altrettante copie a mano di .bsc-stat. Se qualcuno
   * ne aggiunge uno ricopiando la vecchia ricetta di utility, qui si vede.
   */
  it('usa .bsc-stat per i riquadri di combattimento e caratteristiche', () => {
    const wrapper = mountReview('fighter', 'champion', 3)
    const stats = wrapper.findAll('.bsc-stat')
    expect(stats).toHaveLength(12)
    for (const box of stats) {
      expect(box.find('.bsc-stat__label').exists()).toBe(true)
      expect(box.find('.bsc-stat__value').exists()).toBe(true)
      // Il fondo resta agganciato alla utility Tailwind: il foglio di stampa in
      // style.css sbianca `.bg-stone-800`, e senza la classe stamperebbe nero.
      expect(box.classes()).toContain('bg-stone-800')
    }
  })

  /**
   * Il DS vuole il modificatore in rosso (.bsc-stat__mod), ma qui il rosso è il
   * colore dei danni: il modificatore è oro da sempre e l'oro resta.
   */
  it('tiene il modificatore in oro, non nel rosso del design system', () => {
    const wrapper = mountReview('fighter', 'champion', 3)
    const mods = wrapper.findAll('.bsc-stat__mod')
    expect(mods).toHaveLength(6)
    for (const mod of mods) {
      expect(mod.classes()).toContain('text-amber-400')
    }
  })

  /**
   * .font-gothic (Courier Prime) non compariva in nessuno dei nove passi:
   * il prodotto vero era l'unica parte senza la voce del marchio.
   */
  it('dà ai titoli la voce tipografica del marchio', () => {
    const wrapper = mountReview('ranger', 'hunter', 6)
    expect(wrapper.get('#review-heading').classes()).toContain('font-gothic')
    // Só os títulos de seção (h3): os h4 são rótulos menores dentro da
    // seção de magias (concedidas/truques/conhecidas), sem a voz do marchio.
    for (const h of wrapper.findAll('h3')) {
      expect(h.classes()).toContain('font-gothic')
    }
  })
})
