import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import {
  isVariantLoaded,
  _resetCaches,
  getRaces,
  getClasses,
  getBackgrounds,
  getRules,
  getMaxLevel,
  getEquipment,
  getSpells,
  getSpellSlots,
  getCantripsKnown,
  getSpellsKnownCount,
  getSpellcastingProfile,
  ensureSpellData,
  getAvailableLanguages,
  getBrancaloniaRules,
  getApocalisseRules,
  preloadVariantData,
} from './index'
import { VARIANT_INFO, HOME_VARIANT_ORDER, variantInfo } from './variants'
import { GAME_VARIANTS, type GameVariant } from '@/stores/app'

// Fork solo D&D 2024: GAME_VARIANTS ha una sola voce. Gli argomenti delle
// varianti rimosse restano nel tipo per lo stato legato, ma leggono gli
// stessi dati 2024 (coerzione): è quello che questi test tengono fermo.
const variants: GameVariant[] = [...GAME_VARIANTS]
const legate: GameVariant[] = ['dnd5e', 'brancalonia', 'apocalisse']

describe('data loader', () => {
  // Preload all variants before running tests
  beforeAll(async () => {
    await Promise.all(variants.map(v => preloadVariantData(v)))
  })
  describe('getRaces', () => {
    it('returns the 2024 species', () => {
      for (const v of variants) {
        const races = getRaces(v)
        expect(races.length).toBeGreaterThan(0)
        expect(races[0]).toHaveProperty('id')
        expect(races[0]).toHaveProperty('name')
      }
    })

    it('dnd2024 has 9 species', () => {
      expect(getRaces('dnd2024').length).toBe(9)
    })

    it('a legacy variant argument reads the same 2024 species', () => {
      for (const v of legate) {
        expect(getRaces(v), v).toEqual(getRaces('dnd2024'))
      }
    })
  })

  describe('getClasses', () => {
    it('returns the 2024 classes', () => {
      for (const v of variants) {
        const classes = getClasses(v)
        expect(classes.length).toBeGreaterThan(0)
        expect(classes[0]).toHaveProperty('id')
        expect(classes[0]).toHaveProperty('name')
        expect(classes[0]).toHaveProperty('hitDie')
      }
    })

    it('dnd2024 has 12 classes, each with its SRD subclass', () => {
      const classes = getClasses('dnd2024')
      expect(classes.length).toBe(12)
      for (const c of classes) {
        expect(c.subclasses.length, c.id).toBeGreaterThan(0)
      }
    })

    it('a legacy variant argument reads the same 2024 classes', () => {
      for (const v of legate) {
        expect(getClasses(v), v).toEqual(getClasses('dnd2024'))
      }
    })
  })

  describe('getBackgrounds', () => {
    it('returns the 2024 backgrounds', () => {
      for (const v of variants) {
        const bgs = getBackgrounds(v)
        expect(bgs.length).toBeGreaterThan(0)
        expect(bgs[0]).toHaveProperty('id')
        expect(bgs[0]).toHaveProperty('name')
      }
    })

    it('a legacy variant argument reads the same 2024 backgrounds', () => {
      for (const v of legate) {
        expect(getBackgrounds(v), v).toEqual(getBackgrounds('dnd2024'))
      }
    })
  })

  describe('getRules / getMaxLevel', () => {
    it('dnd2024 max level is 20', () => {
      expect(getMaxLevel('dnd2024')).toBe(20)
      expect(getRules('dnd2024').maxLevel).toBe(20)
    })

    it('a legacy variant argument gets the 2024 rules, cap included', () => {
      // Niente tetto al 6° né standard d'argento: quelle varianti sono fuori
      // dal fork, e lo stato legato è coagito a dnd2024.
      for (const v of legate) {
        expect(getMaxLevel(v), v).toBe(20)
        expect(getRules(v), v).toEqual(getRules('dnd2024'))
      }
    })

    it('dnd2024 uses gold standard', () => {
      expect(getRules('dnd2024').currencyStandard).toBe('gold')
    })
  })

  describe('getEquipment', () => {
    it('returns equipment data with weapons and armor', () => {
      const eq = getEquipment('dnd2024')
      expect(eq).toBeDefined()
      expect(eq.simpleWeapons.length).toBeGreaterThan(0)
      expect(eq.martialWeapons.length).toBeGreaterThan(0)
      expect(eq.armor.length).toBeGreaterThan(0)
    })
  })

  describe('getSpells', () => {
    it('returns spells', () => {
      const spells = getSpells('dnd2024')
      expect(spells.length).toBeGreaterThan(0)
      expect(spells[0]).toHaveProperty('name')
      expect(spells[0]).toHaveProperty('level')
    })
  })

  describe('getSpellSlots', () => {
    it('returns spell slots for wizard at level 1', () => {
      const slots = getSpellSlots('wizard', 1)
      expect(slots[1]).toBeGreaterThan(0) // level 1 spell slots
    })

    it('returns empty for non-caster', () => {
      const slots = getSpellSlots('fighter', 1)
      expect(Object.keys(slots)).toHaveLength(0)
    })

    it('returns more slots at higher levels', () => {
      const low = getSpellSlots('wizard', 1)
      const high = getSpellSlots('wizard', 5)
      const lowTotal = Object.values(low).reduce((a, b) => a + b, 0)
      const highTotal = Object.values(high).reduce((a, b) => a + b, 0)
      expect(highTotal).toBeGreaterThan(lowTotal)
    })
  })

  describe('getCantripsKnown', () => {
    it('returns cantrips for wizard', () => {
      expect(getCantripsKnown('wizard', 1)).toBeGreaterThan(0)
    })

    it('returns 0 for non-caster', () => {
      expect(getCantripsKnown('fighter', 1)).toBe(0)
    })

    it('increases cantrips at higher levels', () => {
      expect(getCantripsKnown('wizard', 10)).toBeGreaterThanOrEqual(getCantripsKnown('wizard', 1))
    })
  })

  describe('getSpellsKnownCount', () => {
    const mods = { str: 0, dex: 0, con: 0, int: 3, wis: 2, cha: 1 }

    it('prepared caster: ability mod + level (min 1)', () => {
      // Wizard is a prepared caster using INT
      const count = getSpellsKnownCount('wizard', 3, mods)
      expect(count).toBeGreaterThanOrEqual(1)
    })

    it('returns 0 for non-caster', () => {
      expect(getSpellsKnownCount('fighter', 1, mods)).toBe(0)
    })
  })

  // Nel 2024 tutti gli incantatori preparano, e il numero viene dalla colonna
  // «Incantesimi preparati» della tabella di classe, non da una formula. Un
  // argomento di variante legata non deve far tornare il modello vecchio:
  // legge le stesse classi 2024.
  describe('incantesimi: modello 2024, argomento legato coagito', () => {
    const mods = { str: 0, dex: 0, con: 0, int: 3, wis: 2, cha: 3 }

    it('il bardo è prepared-caster, anche con argomento legato', () => {
      expect(getSpellcastingProfile('bard', 5, mods, 'dnd2024').mode).toBe('prepared')
      for (const v of legate) {
        expect(getSpellcastingProfile('bard', 5, mods, v).mode, v).toBe('prepared')
      }
    })

    it('stregone, warlock e ranger sono prepared-caster nel 2024', () => {
      for (const id of ['sorcerer', 'warlock', 'ranger']) {
        expect(getSpellcastingProfile(id, 5, mods, 'dnd2024').mode, id).toBe('prepared')
        expect(getSpellcastingProfile(id, 5, mods, 'dnd5e').mode, id).toBe('prepared')
      }
    })

    it('il numero di incantesimi preparati viene dalla tabella di classe', () => {
      // Colonna «Incantesimi preparati» dell'SRD 5.2.1, non una formula.
      expect(getSpellcastingProfile('bard', 5, mods, 'dnd2024').spellsCount).toBe(9)
      expect(getSpellcastingProfile('bard', 5, mods, 'dnd5e').spellsCount).toBe(9)
    })

    it('nel 2024 il conteggio non dipende dalla caratteristica', () => {
      // Il numero è stampato in tabella. Se cambiando il modificatore si
      // muove, è tornata una formula al posto della colonna.
      const alto = { str: 0, dex: 0, con: 0, int: 5, wis: 5, cha: 5 }
      const basso = { str: 0, dex: 0, con: 0, int: -1, wis: -1, cha: -1 }
      for (const id of ['bard', 'cleric', 'druid', 'paladin', 'ranger', 'sorcerer', 'warlock', 'wizard']) {
        const a = getSpellcastingProfile(id, 7, alto, 'dnd2024').spellsCount
        const b = getSpellcastingProfile(id, 7, basso, 'dnd2024').spellsCount
        expect(a, id).toBe(b)
        expect(a, id).toBeGreaterThan(0)
      }
    })

    it('il mago segue la tabella anche con modificatore negativo', () => {
      expect(getSpellcastingProfile('wizard', 3, mods, 'dnd2024').spellsCount).toBe(6)
      expect(getSpellcastingProfile('wizard', 1, { ...mods, int: -3 }, 'dnd2024').spellsCount).toBe(4)
    })

    it('guerriero e ladro non lanciano nel 2024', () => {
      // Nei dati SRD 5.2.1 non ci sono sottoclassi incantatrici per loro:
      // spellcasting null, niente slot del terzo incantatore, nemmeno con
      // argomento legato.
      for (const v of ['dnd2024', ...legate] as GameVariant[]) {
        expect(getSpellSlots('fighter', 5, v), v).toEqual({})
        expect(getSpellSlots('rogue', 5, v), v).toEqual({})
        expect(getSpellcastingProfile('fighter', 5, mods, v).mode, v).toBe('none')
      }
    })

    it('gli slot del mago sono quelli a incantatore pieno, per qualunque argomento', () => {
      expect(getSpellSlots('wizard', 5, 'dnd2024')).toEqual({ 1: 4, 2: 3, 3: 2 })
      expect(getSpellSlots('wizard', 5, 'dnd5e')).toEqual({ 1: 4, 2: 3, 3: 2 })
      expect(getCantripsKnown('wizard', 1, 'dnd2024'))
        .toBe(getCantripsKnown('wizard', 1, 'dnd5e'))
    })

    it('senza variante il comportamento è quello del 2024', () => {
      expect(getSpellSlots('wizard', 1)).toEqual(getSpellSlots('wizard', 1, 'dnd2024'))
      expect(getCantripsKnown('bard', 4)).toBe(getCantripsKnown('bard', 4, 'dnd2024'))
      expect(getSpellsKnownCount('bard', 5, mods)).toBe(9)
    })

    it('getSpellsKnownCount dà il numero vero anche nel 2024', () => {
      // Prima tornava 0 perché la colonna non era nei dati: il generatore
      // casuale pescava zero incantesimi per ogni incantatore del 2024.
      expect(getSpellsKnownCount('bard', 5, mods, 'dnd2024')).toBe(9)
      expect(getSpellsKnownCount('wizard', 20, mods, 'dnd2024')).toBe(25)
      expect(getSpellsKnownCount('paladin', 1, mods, 'dnd2024')).toBe(2)
      // Chi non lancia resta a zero.
      expect(getSpellsKnownCount('fighter', 5, mods, 'dnd2024')).toBe(0)
    })

    /** La progressione importata dalla colonna «Incantesimi preparati». */
    describe('la colonna «Incantesimi preparati» del 2024', () => {
      const zero = { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 }
      const conteggio = (id: string, lv: number, v: GameVariant) =>
        getSpellcastingProfile(id, lv, zero, v).spellsCount

      const tabelle: Record<string, number[]> = {
        bard:     [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22],
        cleric:   [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22],
        druid:    [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22],
        paladin:  [2, 3, 4, 5, 6, 6, 7, 7, 9, 9, 10, 10, 11, 11, 12, 12, 14, 14, 15, 15],
        ranger:   [2, 3, 4, 5, 6, 6, 7, 7, 9, 9, 10, 10, 11, 11, 12, 12, 14, 14, 15, 15],
        sorcerer: [2, 4, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22],
        warlock:  [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15],
        wizard:   [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 18, 19, 21, 22, 23, 24, 25],
      }

      for (const [id, attesa] of Object.entries(tabelle)) {
        it(`${id}: livello per livello, dal 1° al 20°`, () => {
          const letta = Array.from({ length: 20 }, (_, i) => conteggio(id, i + 1, 'dnd2024'))
          expect(letta).toEqual(attesa)
        })
      }

      it('il mago si stacca dagli altri incantatori pieni dal 13° livello in su', () => {
        for (let lv = 1; lv <= 12; lv++) {
          expect(conteggio('wizard', lv, 'dnd2024'), `${lv}°`).toBe(conteggio('bard', lv, 'dnd2024'))
        }
        const coda = Array.from({ length: 10 }, (_, i) => conteggio('wizard', i + 11, 'dnd2024'))
        expect(coda).toEqual([16, 16, 17, 18, 19, 21, 22, 23, 24, 25])
        // Dal 14° in poi il numero non coincide più con quello del bardo.
        for (let lv = 14; lv <= 20; lv++) {
          expect(conteggio('wizard', lv, 'dnd2024'), `${lv}°`)
            .not.toBe(conteggio('bard', lv, 'dnd2024'))
        }
        expect(conteggio('wizard', 20, 'dnd2024')).toBe(25)
      })

      it('sopra il 20° livello il numero non sfonda la tabella', () => {
        expect(conteggio('wizard', 21, 'dnd2024')).toBe(25)
        expect(conteggio('bard', 99, 'dnd2024')).toBe(22)
      })

      it('un argomento legato legge la stessa colonna 2024, non una formula', () => {
        const mods14 = { str: 0, dex: 0, con: 0, int: 3, wis: 2, cha: 1 }
        for (const v of legate) {
          // Mago al 5°: 9 preparati da tabella, non INT+livello.
          expect(getSpellcastingProfile('wizard', 5, mods14, v).spellsCount, v).toBe(9)
          expect(getSpellcastingProfile('cleric', 5, mods14, v).spellsCount, v).toBe(9)
          expect(getSpellcastingProfile('druid', 1, mods14, v).spellsCount, v).toBe(4)
          // E tutti preparano: niente known-caster delle varianti rimosse.
          for (const id of ['bard', 'sorcerer', 'ranger', 'warlock']) {
            expect(getSpellcastingProfile(id, 5, mods14, v).mode, `${v}/${id}`).toBe('prepared')
          }
        }
        // E il numero non segue la caratteristica nemmeno con argomento legato.
        expect(getSpellcastingProfile('wizard', 5, { ...mods14, int: 0 }, 'dnd5e').spellsCount).toBe(9)
      })
    })

    it('una classe di una variante rimossa non esiste nei dati 2024', () => {
      // Il burattinaio era una classe propria di un'altra variante: nel fork
      // non è nell'elenco, e il suo profilo è quello di chi non lancia.
      for (const v of ['dnd2024', ...legate] as GameVariant[]) {
        expect(getClasses(v).find(c => c.id === 'burattinaio'), v).toBeUndefined()
        expect(getSpellcastingProfile('burattinaio', 6, mods, v).mode, v).toBe('none')
      }
    })

    it('ogni argomento, legato o no, risponde per ogni classe 2024 senza esplodere', () => {
      for (const v of [...variants, ...legate]) {
        for (const cls of getClasses(v)) {
          const p = getSpellcastingProfile(cls.id, 5, mods, v)
          expect(['none', 'known', 'prepared'], `${v}/${cls.id}`).toContain(p.mode)
          expect(p.cantrips, `${v}/${cls.id}`).toBeGreaterThanOrEqual(0)
        }
      }
    })
  })

  describe('getAvailableLanguages', () => {
    it('dnd2024 includes Common', () => {
      expect(getAvailableLanguages('dnd2024')).toContain('Common')
    })

    it('every argument returns the same languages', () => {
      for (const v of [...variants, ...legate]) {
        expect(getAvailableLanguages(v), v).toEqual(getAvailableLanguages('dnd2024'))
        expect(getAvailableLanguages(v).length).toBeGreaterThan(0)
      }
    })
  })

  describe('regole delle varianti rimosse', () => {
    it('gli stub tornano null per qualunque argomento: quei dati non ci sono', () => {
      for (const v of [...variants, ...legate]) {
        expect(getBrancaloniaRules(v), v).toBeNull()
        expect(getApocalisseRules(v), v).toBeNull()
      }
    })
  })

  // Il descrittore è nato perché colori e link erano ricopiati a mano in cinque
  // viste e 'dnd2024' era stato dimenticato in quattro: qui si controlla che
  // ogni variante dichiarata nello store sia descritta per intero.
  describe('descrittore delle varianti', () => {
    const campiObbligatori = [
      'emoji', 'badge', 'text', 'border', 'borderHover', 'promoBorder', 'link', 'button', 'publisherLabel',
    ] as const

    it('copre ogni variante di GAME_VARIANTS, senza campi vuoti', () => {
      for (const v of GAME_VARIANTS) {
        const info = VARIANT_INFO[v]!
        expect(info, `manca il descrittore di ${v}`).toBeDefined()
        expect(info.id).toBe(v)
        for (const campo of campiObbligatori) {
          expect(info[campo], `${v}.${campo} è vuoto`).toBeTruthy()
        }
      }
    })

    it('dà a ogni variante colori suoi: il distintivo è l\'unico segno che le distingue', () => {
      const distintivi = GAME_VARIANTS.map(v => VARIANT_INFO[v]!.badge)
      expect(new Set(distintivi).size).toBe(GAME_VARIANTS.length)
    })


    /**
     * I link all'editore portavano un codice di affiliazione, e uno puntava al
     * negozio di Acheron Games — cioè l'app incassava una commissione sulle
     * vendite di chi le presta i contenuti, mentre in home dichiara «senza
     * pubblicità». Rimetterlo dev'essere una decisione, non una svista.
     */

    it('ricade su dnd2024 per i personaggi salvati prima delle varianti, e per quelle legate', () => {
      expect(variantInfo(undefined).id).toBe('dnd2024')
      for (const v of legate) {
        expect(variantInfo(v).id, v).toBe('dnd2024')
      }
    })

    it('HOME_VARIANT_ORDER mostra tutte le varianti, ognuna una volta sola', () => {
      expect([...HOME_VARIANT_ORDER].sort()).toEqual([...GAME_VARIANTS].sort())
    })
  })

  // Ultimo blocco del file: azzera le cache, quindi deve girare dopo tutto il resto.
  describe('cache dei dati 2024', () => {
    afterAll(async () => {
      await preloadVariantData('dnd2024')
    })

    it('isVariantLoaded segue l\'unica cache: un argomento legato carica il 2024', async () => {
      _resetCaches()
      expect(isVariantLoaded('dnd2024')).toBe(false)
      expect(isVariantLoaded('dnd5e')).toBe(false)
      // Chiedere i dati con l'argomento legato carica quelli 2024: non esiste
      // una seconda cache da confondere con la prima.
      await preloadVariantData('dnd5e')
      expect(isVariantLoaded('dnd5e')).toBe(true)
      expect(isVariantLoaded('dnd2024')).toBe(true)
      expect(getClasses('dnd2024').length).toBe(12)
    })

    it('ensureSpellData porta i dati del 2024, anche con argomento legato', async () => {
      _resetCaches()
      await ensureSpellData('brancalonia')
      // Senza le classi del 2024 il passo incantesimi vedrebbe una lista vuota.
      expect(getClasses('dnd2024').length).toBeGreaterThan(0)
      expect(getSpellcastingProfile('bard', 5, { str: 0, dex: 0, con: 0, int: 3, wis: 2, cha: 3 }, 'dnd2024').mode).toBe('prepared')
    })

    it('_resetCaches svuota i dati del 2024', async () => {
      await preloadVariantData('dnd2024')
      expect(getRaces('dnd2024').length).toBeGreaterThan(0)
      _resetCaches()
      expect(getRaces('dnd2024')).toHaveLength(0)
      expect(isVariantLoaded('dnd2024')).toBe(false)
    })
  })
})
