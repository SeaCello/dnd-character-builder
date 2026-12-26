import { describe, it, expect, beforeAll } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { generateRandomCharacter } from '@/utils/randomCharacter'
import { preloadVariantData, getBackgrounds } from '@/data'
import { GAME_VARIANTS } from '@/stores/app'

/**
 * Diversi background dichiarano competenze negli strumenti, ma non arrivavano
 * mai al personaggio: il passo Background le mostrava e basta, e il generatore
 * componeva `proficienciesOther` dalla sola classe.
 *
 * Fork solo D&D 2024: GAME_VARIANTS ha una sola voce, e un argomento di
 * variante legata (salvato/importato) legge gli stessi background 2024.
 */
beforeAll(async () => {
  setActivePinia(createPinia())
  for (const v of GAME_VARIANTS) await preloadVariantData(v)
})

describe.each(GAME_VARIANTS)('competenze del background — %s', variante => {
  it('i background che le dichiarano le passano al personaggio', () => {
    const conCompetenze = getBackgrounds(variante).filter(b =>
      b.toolProficiencies.length > 0 || (b.weaponProficiencies?.length ?? 0) > 0)
    expect(conCompetenze.length, 'questa variante ne ha almeno uno').toBeGreaterThan(0)

    // Si generano abbastanza personaggi da incontrare ogni background.
    const visti = new Map<string, string[]>()
    for (let i = 0; i < 200; i++) {
      const c = generateRandomCharacter(variante, 1 + (i % 6))
      if (c.background && !visti.has(c.background)) visti.set(c.background, c.proficienciesOther)
    }

    let controllati = 0
    for (const bg of conCompetenze) {
      const comp = visti.get(bg.id)
      if (!comp) continue
      controllati++
      for (const p of [...bg.toolProficiencies, ...(bg.weaponProficiencies ?? [])]) {
        expect(comp, `${bg.name}: manca «${p}»`).toContain(p)
      }
    }
    expect(controllati, 'almeno un background è stato incontrato').toBeGreaterThan(0)
  })
})

describe('background 2024 e argomento legato', () => {
  it('nessun background 2024 concede competenze nelle armi', () => {
    // Le armi da background erano di un'altra variante, rimossa dal fork:
    // nei dati SRD 5.2.1 nessun background ne dichiara.
    const conArmi = getBackgrounds('dnd2024')
      .filter(b => (b.weaponProficiencies?.length ?? 0) > 0)
      .map(b => b.id)
    expect(conArmi).toEqual([])
  })

  it('una variante legata legge gli stessi background del 2024', () => {
    for (const v of ['dnd5e', 'brancalonia', 'apocalisse'] as const) {
      expect(getBackgrounds(v), v).toEqual(getBackgrounds('dnd2024'))
    }
  })
})
