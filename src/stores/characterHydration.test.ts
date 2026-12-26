import { describe, it as test, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { setActivePinia, createPinia } from 'pinia'
import { CHARACTER_SCHEMA_VERSION, featureNames, migrateCharacter } from './character'
import type { CharacterData } from './character'
import { preloadVariantData, getClasses } from '@/data'

/**
 * Il momento scomodo della migrazione: `pinia-plugin-persistedstate` reidrata
 * dal localStorage in modo sincrono, prima che i dati 2024 — che si caricano
 * a richiesta, per non spedirli a chi non li apre — siano in memoria.
 *
 * Questo file, apposta, **non** chiama `preloadVariantData` all'inizio: è
 * l'unico posto in cui `getClasses()` è ancora vuota, e serve a provare che in
 * quelle condizioni la migrazione non congela un elenco inservibile.
 *
 * La fixture è una scheda legata (variante rimossa dal fork): la migrazione
 * la coagisce a dnd2024, conserva ogni nome salvato e attribuisce solo i
 * privilegi che esistono nei dati 2024; gli altri restano `unknown`.
 */
describe('migrazione all\'idratazione, prima che i dati 2024 esistano', () => {
  function fixture(): CharacterData {
    return JSON.parse(fs.readFileSync(
      path.join(__dirname, '__fixtures__', 'reale-dnd5e-barbaro-10.json'), 'utf8',
    )) as CharacterData
  }

  test('a dati scarichi non perde nulla e si riserva di rifare il lavoro', async () => {
    setActivePinia(createPinia())
    expect(getClasses('dnd2024'), 'i dati non dovevano essere ancora caricati').toHaveLength(0)

    const c = fixture()
    expect(c.variant, 'la fixture è una scheda legata').toBe('dnd5e')
    const featuresTraitsSalvati = [...c.featuresTraits]
    migrateCharacter(c)

    // La variante legata è coagita subito, anche a dati scarichi.
    expect(c.variant).toBe('dnd2024')
    // Lo slug d'armatura non dipende dal caricamento: la tabella è statica.
    expect(c.armorId).toBe('')
    // Nessun nome si perde…
    expect(featureNames(c.featureEntries!)).toEqual(featuresTraitsSalvati)
    expect(c.featuresTraits).toEqual(featuresTraitsSalvati)
    // …ma senza dati le voci non sanno da dove vengono, quindi la migrazione
    // resta dichiaratamente incompiuta invece di spacciarsi per finita.
    expect(c.featureEntries!.every(e => e.source === 'unknown')).toBe(true)
    expect(c.schemaVersion).toBe(1)

    // Caricati i dati (anche chiedendoli con l'argomento legato), il
    // passaggio successivo la porta a termine.
    await preloadVariantData('dnd5e')
    expect(getClasses('dnd2024').length).toBeGreaterThan(0)
    migrateCharacter(c)
    expect(c.variant).toBe('dnd2024')
    expect(c.schemaVersion).toBe(CHARACTER_SCHEMA_VERSION)
    expect(c.featureEntries!.some(e => e.source === 'class')).toBe(true)
    // I privilegi che nei dati 2024 non esistono con quel nome — o la cui
    // sottoclasse legata ('berserker') non è un id 2024 — restano voci
    // oneste `unknown`, col nome intatto: niente si perde, niente si inventa.
    const sconosciute = c.featureEntries!
      .filter(e => e.source === 'unknown')
      .map(e => e.name)
    expect(sconosciute).toEqual([
      'extra-language',
      'Primal Path',
      'Primal Path feature',
      'Brutal Critical (1 die)',
      'Primal Path feature',
      'Frenzy',
    ])
    expect(featureNames(c.featureEntries!)).toEqual(featuresTraitsSalvati)
    expect(c.featuresTraits).toEqual(featuresTraitsSalvati)
  })
})
