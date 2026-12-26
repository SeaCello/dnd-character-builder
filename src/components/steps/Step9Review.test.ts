import { describe, it, expect, beforeAll, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { setActivePinia, createPinia } from 'pinia'
import { useCharacterStore } from '@/stores/character'
import { getClasses, preloadVariantData } from '@/data'
import Step9Review from './Step9Review.vue'
import mensagensPt from '@/i18n/locales/pt.json'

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

describe('Step9Review — resumo completo e ações (PT)', () => {
  const i18nPt = createI18n({
    legacy: false, locale: 'pt', fallbackLocale: 'pt',
    messages: { pt: mensagensPt }, missingWarn: false, fallbackWarn: false,
  })

  function montarPatrulheiroElfoDaFloresta() {
    const store = useCharacterStore()
    store.resetCharacter()
    const c = store.character
    c.variant = 'dnd2024'
    c.name = 'Thalion'
    c.race = 'elf'
    c.subrace = 'wood-elf'
    c.className = 'ranger'
    c.level = 1
    c.background = 'outlander'
    c.abilityScores = { str: 12, dex: 16, con: 14, int: 10, wis: 15, cha: 8 }
    c.savingThrowProficiencies = ['str', 'dex']
    c.skillProficiencies = ['perception', 'stealth', 'survival']
    c.languages = ['Common', 'Elvish']
    c.equipment = ['Longbow', '20 Arrows', "Explorer's Pack"]
    c.weapons = [{ name: 'Longbow', attackBonus: 5, damage: '1d8+3' }]
    c.armor = 'Studded Leather'
    c.speed = 35
    c.spellcastingClass = 'ranger'
    c.spellcastingAbility = 'wis'
    c.spellsPrepared = ['1-cure-wounds']
    store.syncClassAndLevel()
    return mount(Step9Review, {
      global: { plugins: [i18nPt], stubs: { VariantPromo: true, RouterLink: true } },
    })
  }

  it('mostra o resumo completo do Elfo da Floresta Patrulheiro de nível 1', () => {
    const wrapper = montarPatrulheiroElfoDaFloresta()
    const texto = wrapper.text()
    for (const esperado of [
      'Thalion', 'Elfo (Elfo da Floresta)', 'Patrulheiro 1', 'Forasteiro',
      'Classe de Armadura', 'Pontos de Vida', 'Iniciativa', 'Deslocamento',
      '10,5m', '35 pés', 'Bônus de Proficiência',
      'Testes de Resistência', 'Perícias', 'Percepção',
      'Características de Classe', 'Equipamento', 'Arco Longo',
      'Idiomas', 'Comum', 'Élfico',
      // Magias concedidas, com origem e usos gratuitos
      'Marca do Caçador', 'Concedida pela classe',
      '2 conjuração(ões) gratuita(s) por descanso longo',
      'Druidismo', 'Concedida pela espécie',
    ]) {
      expect(texto, esperado).toContain(esperado)
    }
    // Atributos e modificadores
    expect(texto).toContain('16')
    expect(texto).toContain('+3')
    expect(wrapper.find('[data-testid="review-incomplete"]').exists()).toBe(false)
  })

  it('botões Baixar PDF, Imprimir, Salvar e Voltar visíveis no topo (celular)', () => {
    const wrapper = montarPatrulheiroElfoDaFloresta()
    const topo = wrapper.get('[data-testid="review-actions-top"]')
    for (const rotulo of ['Baixar PDF', 'Imprimir', 'Salvar Personagem', 'Voltar']) {
      expect(topo.text(), rotulo).toContain(rotulo)
    }
    // E também no fim da ficha
    const botoes = wrapper.findAll('button').map(b => b.text())
    expect(botoes.filter(t => t.includes('Baixar PDF')).length).toBeGreaterThanOrEqual(2)
    expect(botoes.filter(t => t.includes('Imprimir')).length).toBeGreaterThanOrEqual(2)
  })

  /**
   * O defeito relatado: personagem incompleto/antigo abria a revisão vazia.
   * Agora o resumo aparece com o aviso do que falta.
   */
  it('personagem incompleto mostra aviso do que falta, não tela vazia', () => {
    const store = useCharacterStore()
    store.resetCharacter()
    const wrapper = mount(Step9Review, {
      global: { plugins: [i18nPt], stubs: { VariantPromo: true, RouterLink: true } },
    })
    const aviso = wrapper.get('[data-testid="review-incomplete"]')
    expect(aviso.text()).toContain('Personagem incompleto')
    for (const campo of ['Nome', 'Espécie', 'Classe e Nível', 'Antecedente']) {
      expect(aviso.text(), campo).toContain(campo)
    }
    expect(wrapper.text()).toContain('Baixar PDF')
    expect(wrapper.text()).toContain('Imprimir')
  })

  it('personagem salvo antigo, sem campos novos, renderiza a revisão', () => {
    const store = useCharacterStore()
    // Forma antiga: sem abilityScores, listas, moedas etc.
    store.character = {
      id: 'antigo', variant: 'dnd2024', name: 'Velho', race: 'elf',
      subrace: 'wood-elf', className: 'ranger', level: 1, background: 'outlander',
    } as never
    const wrapper = mount(Step9Review, {
      global: { plugins: [i18nPt], stubs: { VariantPromo: true, RouterLink: true } },
    })
    expect(wrapper.text()).toContain('Velho')
    expect(wrapper.text()).toContain('Elfo da Floresta')
    expect(wrapper.text()).toContain('Baixar PDF')
  })
})
