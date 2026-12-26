import { describe, it, expect, beforeAll } from 'vitest'
import { HALF_CASTER_SLOTS_2024, getHalfCasterSlotsForLevel2024 } from './rules'
import { getSpellSlots, getMulticlassSpellSlots, preloadVariantData } from '../index'
import type { GameVariant } from '@/stores/app'

const LEVELS = Array.from({ length: 20 }, (_, i) => i + 1)
const HALF_CASTERS = ['paladin', 'ranger'] as const
/** Argomenti di varianti rimosse: stato legato, coagito a dnd2024. */
const LEGATE: GameVariant[] = ['dnd5e', 'brancalonia', 'apocalisse']

describe('semi-incantatori 2024', () => {
  beforeAll(async () => {
    await preloadVariantData('dnd2024')
  })

  it('la tabella 2024 dà il primo slot già al 1º livello', () => {
    // Il senso di questo file: nel 2024 paladino e ranger lanciano dal 1º
    // livello. Se la prima riga tornasse vuota, il difetto è tornato.
    expect(HALF_CASTER_SLOTS_2024).toHaveLength(20)
    expect(HALF_CASTER_SLOTS_2024[0]).toEqual([2])
  })

  it('al 1º livello paladino e ranger hanno due slot, anche con argomento legato', () => {
    for (const cls of HALF_CASTERS) {
      expect(getSpellSlots(cls, 1, 'dnd2024'), cls).toEqual({ 1: 2 })
      for (const v of LEGATE) {
        expect(getSpellSlots(cls, 1, v), `${cls}/${v}`).toEqual({ 1: 2 })
      }
    }
  })

  it('la progressione segue la tabella dell\'SRD 5.2.1 a ogni livello', () => {
    for (const cls of HALF_CASTERS) {
      for (const level of LEVELS) {
        expect(getSpellSlots(cls, level, 'dnd2024'), `${cls} liv. ${level}`)
          .toEqual(getHalfCasterSlotsForLevel2024(level))
      }
    }
    // Qualche riga trascritta a mano dal PDF, per non fidarsi solo di se stessi.
    expect(getHalfCasterSlotsForLevel2024(5)).toEqual({ 1: 4, 2: 2 })
    expect(getHalfCasterSlotsForLevel2024(9)).toEqual({ 1: 4, 2: 3, 3: 2 })
    expect(getHalfCasterSlotsForLevel2024(17)).toEqual({ 1: 4, 2: 3, 3: 3, 4: 3, 5: 1 })
    expect(getHalfCasterSlotsForLevel2024(20)).toEqual({ 1: 4, 2: 3, 3: 3, 4: 3, 5: 2 })
  })

  it('un argomento legato non cambia la progressione, e gli altri incantatori restano i loro', () => {
    for (const v of LEGATE) {
      for (const level of LEVELS) {
        expect(getSpellSlots('paladin', level, v), `${v} liv. ${level}`)
          .toEqual(getSpellSlots('paladin', level, 'dnd2024'))
      }
    }
    // Incantatore pieno e patto: righe note della tabella 2024.
    expect(getSpellSlots('wizard', 1, 'dnd2024')).toEqual({ 1: 2 })
    expect(getSpellSlots('wizard', 5, 'dnd2024')).toEqual({ 1: 4, 2: 3, 3: 2 })
    expect(getSpellSlots('warlock', 5, 'dnd2024')).toEqual({ 3: 2 })
  })

  it('livelli fuori tabella non inventano slot', () => {
    expect(getHalfCasterSlotsForLevel2024(0)).toEqual({})
    expect(getHalfCasterSlotsForLevel2024(21)).toEqual({})
  })
})

/**
 * Tabella «Incantatore multiclasse» dell'SRD 5.2.1 (p. 28), trascritta a mano.
 * Serve da metro indipendente: se il codice e la tabella si allontanano, uno
 * dei due ha torto e il test lo dice.
 */
const MULTICLASS_TABLE_2024: readonly number[][] = [
  [2], [3], [4, 2], [4, 3], [4, 3, 2],
  [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1, 1],
  [4, 3, 3, 3, 3, 1, 1, 1, 1], [4, 3, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 3, 2, 2, 1, 1],
]

/** Riga della tabella → mappa livello di incantesimo → slot. */
function tableRow(casterLevel: number): Record<number, number> {
  const row = MULTICLASS_TABLE_2024[Math.min(casterLevel, 20) - 1] ?? []
  const out: Record<number, number> = {}
  row.forEach((n, i) => { if (n > 0) out[i + 1] = n })
  return out
}

type Entry = { classId: string; level: number; casterType: string | null }
const half = (id: string, level: number): Entry => ({ classId: id, level, casterType: 'half' })
const full = (id: string, level: number): Entry => ({ classId: id, level, casterType: 'full' })

describe('multiclasse 2024', () => {
  beforeAll(async () => {
    await preloadVariantData('dnd2024')
  })

  it('i livelli da semi-incantatore si arrotondano per eccesso', () => {
    // SRD 5.2.1 p. 28: «Metà dei suoi livelli (arrotondati per eccesso) nelle
    // classi del paladino e del ranger».
    const party = [half('paladin', 1), full('wizard', 1)]
    expect(getMulticlassSpellSlots(party, 'dnd2024').slots).toEqual(tableRow(2))
  })

  it('l\'arrotondamento per eccesso vale a ogni livello da semi-incantatore', () => {
    for (let pal = 1; pal <= 19; pal++) {
      const party = [half('paladin', pal), full('wizard', 1)]
      expect(getMulticlassSpellSlots(party, 'dnd2024').slots, `paladino ${pal}/mago 1`)
        .toEqual(tableRow(Math.ceil(pal / 2) + 1))
    }
  })

  it('due semi-incantatori si arrotondano ciascuno per conto suo', () => {
    // Paladino 3/ranger 3: 2+2 = incantatore di 4º livello. Due
    // arrotondamenti, non uno sul totale.
    const party = [half('paladin', 3), half('ranger', 3)]
    expect(getMulticlassSpellSlots(party, 'dnd2024').slots).toEqual(tableRow(4))
  })

  it('la magia del patto resta un serbatoio a parte', () => {
    for (let lv = 1; lv <= 20; lv++) {
      const party = [{ classId: 'warlock', level: lv, casterType: 'pact' }, full('wizard', 3)]
      const result = getMulticlassSpellSlots(party, 'dnd2024')
      // Gli slot normali sono solo quelli del mago 3; il patto sta a parte,
      // in un unico livello di incantesimo.
      expect(result.slots, `warlock ${lv}`).toEqual(tableRow(3))
      expect(Object.keys(result.pactSlots).length, `warlock ${lv}`).toBe(1)
    }
    expect(getMulticlassSpellSlots(
      [{ classId: 'warlock', level: 5, casterType: 'pact' }, full('wizard', 3)], 'dnd2024',
    ).pactSlots).toEqual({ 3: 2 })
  })

  it('il terzo incantatore resta per difetto', () => {
    // Nel 2024 non esiste come classe che lancia, ma un ingresso 'third'
    // (scheda legata) continua a contare per difetto, come dice la tabella.
    const party = [{ classId: 'fighter', level: 7, casterType: 'third' }, full('wizard', 1)]
    expect(getMulticlassSpellSlots(party, 'dnd2024').slots).toEqual(tableRow(3))
  })

  it('argomento legato e chiamata senza variante contano come il 2024', () => {
    const party = [half('paladin', 5), full('cleric', 5)]
    // Paladino 5 arrotondato per eccesso (3) + chierico 5 = incantatore 8°.
    expect(getMulticlassSpellSlots(party, 'dnd2024').slots).toEqual(tableRow(8))
    expect(getMulticlassSpellSlots(party).slots).toEqual(tableRow(8))
    for (const v of LEGATE) {
      expect(getMulticlassSpellSlots(party, v).slots, v).toEqual(tableRow(8))
    }
  })

  it('senza semi-incantatori il conto è la somma dei livelli pieni', () => {
    for (let lv = 1; lv <= 19; lv++) {
      const party = [full('wizard', lv), full('cleric', 1)]
      expect(getMulticlassSpellSlots(party, 'dnd2024').slots, `mago ${lv}`)
        .toEqual(tableRow(lv + 1))
    }
  })
})
