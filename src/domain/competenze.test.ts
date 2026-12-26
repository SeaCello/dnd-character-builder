import { describe, it, expect } from 'vitest'
import { dnd2024Classes } from '@/data/dnd2024/classes'
import { SKILLS } from '@/data/dnd5e/skills'
import type { CharacterClass } from '@/data/dnd5e/classes'
import {
  getExpertiseGrants,
  getExpertiseCount,
  getExpertiseOptions,
  reconcileExpertise,
  competenzeConcesse,
  raddoppiConcessi,
  competenzeDaScegliere,
  riallineaScelte,
  mezzaCompetenza,
} from './competenze'
import type { SceltaCompetenza } from './competenze'

function classById(list: readonly CharacterClass[], id: string): CharacterClass {
  const cls = list.find(c => c.id === id)
  if (!cls) throw new Error(`classe "${id}" assente dai dati`)
  return cls
}

/** Livello a cui i dati collocano il privilegio indicato */
function featureLevel(cls: CharacterClass, featureId: string): number {
  const feature = cls.features.find(f => f.id === featureId)
  if (!feature) throw new Error(`privilegio "${featureId}" assente da ${cls.id}`)
  return feature.level
}

const allSkillIds = SKILLS.map(s => s.id)

/**
 * Fork solo D&D 2024 (SRD 5.2.1): le tabelle di Expertise, competenze
 * concesse e scelte delle altre varianti non devono più concedere niente a
 * un personaggio — la sua variante è coagita a dnd2024 alla migrazione.
 */
describe('competenze raddoppiate — D&D 2024', () => {
  const rogue = classById(dnd2024Classes, 'rogue')
  const bard = classById(dnd2024Classes, 'bard')
  const ranger = classById(dnd2024Classes, 'ranger')
  const wizard = classById(dnd2024Classes, 'wizard')

  it('il ladro ne prende 2 al 1° e 2 al 6°', () => {
    expect(featureLevel(rogue, 'expertise')).toBe(1)
    expect(featureLevel(rogue, 'expertise-2')).toBe(6)

    expect(getExpertiseCount(rogue, 'dnd2024', 1)).toBe(2)
    expect(getExpertiseCount(rogue, 'dnd2024', 5)).toBe(2)
    expect(getExpertiseCount(rogue, 'dnd2024', 6)).toBe(4)
    expect(getExpertiseCount(rogue, 'dnd2024', 20)).toBe(4)
  })

  it('il bardo ne prende 2 al 2° e 2 al 9°', () => {
    expect(featureLevel(bard, 'expertise')).toBe(2)
    expect(featureLevel(bard, 'expertise-d')).toBe(9)

    expect(getExpertiseCount(bard, 'dnd2024', 1)).toBe(0)
    expect(getExpertiseCount(bard, 'dnd2024', 2)).toBe(2)
    expect(getExpertiseCount(bard, 'dnd2024', 8)).toBe(2)
    expect(getExpertiseCount(bard, 'dnd2024', 9)).toBe(4)
  })

  it('il ranger ne prende 1 col Deft Explorer al 2° e 2 al 9°', () => {
    expect(featureLevel(ranger, 'deft-explorer')).toBe(2)
    expect(featureLevel(ranger, 'expertise')).toBe(9)

    expect(getExpertiseCount(ranger, 'dnd2024', 1)).toBe(0)
    expect(getExpertiseCount(ranger, 'dnd2024', 2)).toBe(1)
    expect(getExpertiseCount(ranger, 'dnd2024', 9)).toBe(3)
  })

  it('il mago ne prende 1 al 2°, ma solo fra le sei abilità dello Studioso', () => {
    expect(featureLevel(wizard, 'scholar')).toBe(2)

    const grants = getExpertiseGrants(wizard, 'dnd2024', 20)
    expect(grants).toHaveLength(1)
    expect(grants[0]!.count).toBe(1)
    expect(grants[0]!.restrictedTo).toEqual(
      ['arcana', 'history', 'investigation', 'medicine', 'nature', 'religion'],
    )
  })

  it('i privilegi tornano ordinati per livello, col nome da mostrare', () => {
    const grants = getExpertiseGrants(rogue, 'dnd2024', 20)
    expect(grants.map(g => g.level)).toEqual([1, 6])
    expect(grants.map(g => g.featureId)).toEqual(['expertise', 'expertise-2'])
    expect(grants.every(g => g.featureName.length > 0)).toBe(true)
    // Nessuna limitazione di elenco: il ladro sceglie fra tutte le sue competenze
    expect(grants.every(g => g.restrictedTo === undefined)).toBe(true)
  })

  it('le classi senza Expertise restano a zero', () => {
    const conExpertise = new Set(['rogue', 'bard', 'ranger', 'wizard'])
    const altre = dnd2024Classes.filter(c => !conExpertise.has(c.id))
    expect(altre.length).toBeGreaterThan(0)
    for (const cls of altre) {
      expect(getExpertiseCount(cls, 'dnd2024', 20), cls.id).toBe(0)
    }
  })
})

describe('elenco delle abilità raddoppiabili', () => {
  const rogue = classById(dnd2024Classes, 'rogue')
  const bard = classById(dnd2024Classes, 'bard')
  const wizard = classById(dnd2024Classes, 'wizard')

  it('offre solo le abilità in cui il personaggio è già competente', () => {
    const options = getExpertiseOptions(rogue, 'dnd2024', 1, ['stealth', 'perception'])
    expect(options).toEqual(['perception', 'stealth'])
  })

  it("torna sempre nell'ordine canonico, non in quello di scelta", () => {
    const scelte = ['survival', 'acrobatics', 'history']
    const options = getExpertiseOptions(rogue, 'dnd2024', 1, scelte)
    const atteso = allSkillIds.filter(id => scelte.includes(id))
    expect(options).toEqual(atteso)
    expect(options).not.toEqual(scelte)
  })

  it('scarta le voci che non sono abilità note', () => {
    // `skillProficiencies` è un elenco piatto: ci finiscono anche id storti
    // (per esempio "sleight of hand" con lo spazio invece del trattino).
    const options = getExpertiseOptions(rogue, 'dnd2024', 1, ['stealth', 'sleight of hand', "thieves' tools"])
    expect(options).toEqual(['stealth'])
  })

  it('senza privilegi maturati non offre nulla, anche se il personaggio è competente', () => {
    // Il bardo 2024 matura Expertise al 2°: al 1° il selettore è vuoto.
    expect(getExpertiseOptions(bard, 'dnd2024', 1, ['persuasion', 'performance'])).toEqual([])
  })

  it('lo Studioso del mago vede solo le abilità del suo elenco ristretto', () => {
    const options = getExpertiseOptions(wizard, 'dnd2024', 2, ['arcana', 'stealth', 'nature'])
    expect(options).toEqual(['arcana', 'nature'])
  })

  it('il selettore non offre di raddoppiare ciò che è già raddoppiato', () => {
    // Altrimenti si spende uno slot di Maestria per un raddoppio che il
    // personaggio ha comunque.
    const competente = ['stealth', 'perception', 'acrobatics']
    expect(getExpertiseOptions(rogue, 'dnd2024', 1, competente))
      .toEqual(['acrobatics', 'perception', 'stealth'])
    expect(getExpertiseOptions(rogue, 'dnd2024', 1, competente, ['perception']))
      .toEqual(['acrobatics', 'stealth'])
  })
})

describe('riallineamento della scelta', () => {
  it('toglie le competenze che non sono più fra le opzioni', () => {
    expect(reconcileExpertise(['stealth', 'arcana'], ['stealth', 'perception'], 2))
      .toEqual(['stealth'])
  })

  it("taglia l'eccedenza quando il numero concesso cala", () => {
    expect(reconcileExpertise(['stealth', 'perception', 'acrobatics'], ['stealth', 'perception', 'acrobatics'], 2))
      .toEqual(['stealth', 'perception'])
  })

  it('non lascia doppioni a rubare uno slot', () => {
    expect(reconcileExpertise(['stealth', 'stealth', 'perception'], ['stealth', 'perception'], 2))
      .toEqual(['stealth', 'perception'])
  })

  it("non modifica l'elenco ricevuto", () => {
    const current = ['stealth', 'arcana']
    const risultato = reconcileExpertise(current, ['stealth'], 2)
    expect(current).toEqual(['stealth', 'arcana'])
    expect(risultato).not.toBe(current)
  })

  it('con zero slot svuota la scelta', () => {
    expect(reconcileExpertise(['stealth'], ['stealth'], 0)).toEqual([])
  })
})

/**
 * I privilegi delle varianti rimosse possono restare scritti in una scheda
 * legata (nomi conservati dalla migrazione), ma nel 2024 non concedono,
 * non raddoppiano e non aprono scelte: nessuna di quelle sottoclassi esiste
 * nei dati SRD 5.2.1.
 */
describe('privilegi legati nel 2024: nessuna concessione', () => {
  const LEGATI = [
    'brigandage', 'competence-bonus', 'disheartening-presence',
    'master-of-performance', 'treasure-seeker', 'improved-perception',
    'formidable-warrior',
  ]

  it('non concedono competenze d\'ufficio', () => {
    expect(competenzeConcesse(LEGATI, 'dnd2024')).toEqual([])
    for (const id of LEGATI) {
      expect(competenzeConcesse([id], 'dnd2024'), id).toEqual([])
    }
  })

  it('non raddoppiano d\'ufficio', () => {
    expect(raddoppiConcessi(LEGATI, 'dnd2024')).toEqual([])
  })

  it('non aprono scelte di competenza', () => {
    expect(competenzeDaScegliere(LEGATI, 'dnd2024')).toEqual([])
  })

  it('e nemmeno i privilegi 2024 concedono d\'ufficio: nel SRD 5.2.1 non ce ne sono', () => {
    const ids2024 = dnd2024Classes.flatMap(c => [
      ...c.features.map(f => f.id),
      ...c.subclasses.flatMap(s => s.features.map(f => f.id)),
    ])
    expect(ids2024.length).toBeGreaterThan(0)
    expect(competenzeConcesse(ids2024, 'dnd2024')).toEqual([])
    expect(raddoppiConcessi(ids2024, 'dnd2024')).toEqual([])
    expect(competenzeDaScegliere(ids2024, 'dnd2024')).toEqual([])
  })
})

describe('riallineare una scelta di competenza già fatta', () => {
  // Scelta sintetica: la meccanica di riallineamento è generica e va tenuta
  // anche se oggi nessuna classe 2024 la alimenta.
  const scelta: SceltaCompetenza[] = [
    { featureId: 'privilegio-di-prova', candidate: ['athletics', 'history', 'survival'], quante: 1 },
  ]

  it('tiene quella valida', () => {
    expect(riallineaScelte({ 'privilegio-di-prova': ['history'] }, scelta))
      .toEqual({ 'privilegio-di-prova': ['history'] })
  })

  it('butta quella che non è fra le candidate', () => {
    expect(riallineaScelte({ 'privilegio-di-prova': ['stealth'] }, scelta)).toEqual({})
  })

  it('e tutto, se il privilegio non c\'è più', () => {
    // Una scelta che sopravvive al privilegio che la concedeva è una
    // competenza che il personaggio non ha.
    expect(riallineaScelte({ 'privilegio-di-prova': ['history'] }, [])).toEqual({})
  })

  it('taglia l\'eccedenza e i doppioni', () => {
    expect(riallineaScelte({ 'privilegio-di-prova': ['history', 'athletics'] }, scelta))
      .toEqual({ 'privilegio-di-prova': ['history'] })
    expect(riallineaScelte({ 'privilegio-di-prova': ['history', 'history'] }, scelta))
      .toEqual({ 'privilegio-di-prova': ['history'] })
  })
})

describe('mezza competenza (Factotum)', () => {
  it('metà del bonus di competenza, arrotondata per difetto', () => {
    // Bonus di competenza +2 fino al 4°, +3 dal 5°: metà fa 1 in entrambi i
    // casi, e 2 solo dal 9° in poi.
    expect(mezzaCompetenza({ level: 2, featureEntries: [{ id: 'jack-of-all-trades' }] })).toBe(1)
    expect(mezzaCompetenza({ level: 5, featureEntries: [{ id: 'jack-of-all-trades' }] })).toBe(1)
    expect(mezzaCompetenza({ level: 9, featureEntries: [{ id: 'jack-of-all-trades' }] })).toBe(2)
  })

  it('senza il privilegio non aggiunge niente', () => {
    expect(mezzaCompetenza({ level: 9, featureEntries: [{ id: 'expertise' }] })).toBe(0)
    expect(mezzaCompetenza({ level: 9 })).toBe(0)
  })

  it('riconosce anche una scheda vecchia, che ha solo i nomi', () => {
    // `featureEntries` è arrivato dopo: le schede salvate prima portano ancora
    // il solo elenco piatto dei nomi inglesi, e devono contare lo stesso.
    expect(mezzaCompetenza({ level: 2, featuresTraits: ['Jack of All Trades'] })).toBe(1)
    expect(mezzaCompetenza({ level: 2, featuresTraits: ['Expertise'] })).toBe(0)
  })

  it('il bardo 2024 lo prende al 2° livello, come dice l\'SRD 5.2.1', () => {
    const bardo = classById(dnd2024Classes, 'bard')
    expect(featureLevel(bardo, 'jack-of-all-trades')).toBe(2)
  })
})
