import { describe, it, expect, beforeAll, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { setActivePinia, createPinia } from 'pinia'
import { useCharacterStore } from '@/stores/character'
import { preloadVariantData } from '@/data'
import Step2Race from './Step2Race.vue'

// Minimal i18n — with locale 'en', game terms fall back to the raw English
// names, so buttons read "Elf" / "Drow" / "Wood Elf".
const i18n = createI18n({
  legacy: false,
  locale: 'en',
  fallbackLocale: 'en',
  messages: { en: {} },
  missingWarn: false,
  fallbackWarn: false,
})

function mountStep() {
  const store = useCharacterStore()
  store.character.variant = 'dnd2024'
  const wrapper = mount(Step2Race, { global: { plugins: [i18n] } })
  return { store, wrapper }
}

// 2024: le specie non danno bonus di caratteristica (li dà il background);
// l'elfo sceglie una discendenza. Il difetto originale (issue #1) era che
// scegliere la sottorazza a mano la faceva tornare alla prima.
describe('Step2Race — lineage selection (2024)', () => {
  beforeAll(async () => {
    await preloadVariantData('dnd2024')
  })
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  async function selectElf(wrapper: ReturnType<typeof mountStep>['wrapper']) {
    const raceBtn = wrapper.findAll('[role="radio"]')
      .find(b => b.attributes('aria-label') === 'Elf')
    expect(raceBtn, 'Elf species button should exist').toBeTruthy()
    await raceBtn!.trigger('click')
  }

  function lineageButtons(wrapper: ReturnType<typeof mountStep>['wrapper']) {
    const groups = wrapper.findAll('[role="radiogroup"]')
    // The last radiogroup is the lineage picker
    const subGroup = groups[groups.length - 1]!
    return subGroup.findAll('button')
  }

  it('defaults to the first lineage and grants no ability bonuses', async () => {
    const { store, wrapper } = mountStep()
    await selectElf(wrapper)

    expect(store.character.race).toBe('elf')
    expect(store.character.subrace).toBe('drow')
    // 2024: ability increases come from the background, not the species
    expect(store.character.racialBonuses).toEqual({})
  })

  it('keeps a manually chosen lineage (regression)', async () => {
    const { store, wrapper } = mountStep()
    await selectElf(wrapper)

    const wood = lineageButtons(wrapper).find(b => b.text().includes('Wood Elf'))
    expect(wood, 'Wood Elf lineage button should exist').toBeTruthy()
    await wood!.trigger('click')

    // Before the fix, selecting a subrace reverted to the first one.
    expect(store.character.subrace).toBe('wood-elf')
    expect(wood!.attributes('aria-checked')).toBe('true')
    expect(store.character.racialBonuses).toEqual({})
  })

  it('a species without lineages leaves subrace empty', async () => {
    const { store, wrapper } = mountStep()
    const dwarfBtn = wrapper.findAll('[role="radio"]')
      .find(b => b.attributes('aria-label') === 'Dwarf')
    expect(dwarfBtn, 'Dwarf species button should exist').toBeTruthy()
    await dwarfBtn!.trigger('click')

    expect(store.character.race).toBe('dwarf')
    expect(store.character.subrace).toBe('')
    expect(store.character.racialBonuses).toEqual({})
  })
})
