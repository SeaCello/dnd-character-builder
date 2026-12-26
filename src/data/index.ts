// Carregador de dados do fork: somente D&D 2024 (SRD 5.2.1, CC BY 4.0).
// As outras variantes do projeto original não são importadas aqui, então
// não entram no bundle. A lista de magias e o equipamento reaproveitam os
// módulos base (SRD) com os ajustes 2024 de dnd2024/spells.ts.
import type { GameVariant } from '@/stores/app'
import type { AbilityScores } from '@/stores/character'
import type { Race } from './dnd5e/races'
import type { CharacterClass } from './dnd5e/classes'
import type { Background } from './dnd5e/backgrounds'
import type { Spell } from './dnd5e/spells'
import type { EquipmentSet } from './dnd5e/equipment'
import type { Condition } from './dnd5e/conditions'
import { dnd2024TraitDescriptionsPt } from './dnd2024/traits-pt'
import { dnd2024TraitDescriptionsEn } from './dnd2024/traits-en'

declare const __BUILD_HASH__: string
const BUILD_HASH = typeof __BUILD_HASH__ !== 'undefined' ? __BUILD_HASH__ : 'dev'
const CACHE_PREFIX = `gamedata:v${BUILD_HASH}:`

export function sweepStaleCache(): void {
  try {
    const keys: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k?.startsWith('gamedata:') && !k.startsWith(CACHE_PREFIX)) keys.push(k)
    }
    keys.forEach(k => localStorage.removeItem(k))
  } catch { /* sem localStorage */ }
}

function lsGet<T>(m: string): T | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + m)
    if (raw) return JSON.parse(raw) as T
  } catch { /* ignore */ }
  return null
}
function lsSet(m: string, data: unknown): void {
  try { localStorage.setItem(CACHE_PREFIX + m, JSON.stringify(data)) } catch { /* quota */ }
}

let _species: readonly Race[] | null = null
let _classes: readonly CharacterClass[] | null = null
let _backgrounds: readonly Background[] | null = null
let _spells: readonly Spell[] | null = null
let _equipment: EquipmentSet | null = null
let _conditions: readonly Condition[] | null = null
let _featureIt: Record<string, string> | null = null
let _featurePt: Record<string, string> | null = null
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let _slots: ((casterType: any, level: number) => Record<number, number>) | null = null
let _halfSlots: ((level: number) => Record<number, number>) | null = null
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let _multiSlots: ((classes: any[]) => { slots: Record<number, number>; pactSlots: Record<number, number> }) | null = null
let _prepared: ((classId: string, level: number) => number | null) | null = null
let _pAll: Promise<void> | null = null

function ensureAll(): Promise<void> {
  if (_species && _classes && _backgrounds && _spells && _equipment && _conditions && _prepared) {
    return Promise.resolve()
  }
  if (_pAll) return _pAll
  const cs = lsGet<Race[]>('dnd24-species')
  const cc = lsGet<CharacterClass[]>('dnd24-classes')
  const cb = lsGet<Background[]>('dnd24-backgrounds')
  _pAll = Promise.all([
    cs ? Promise.resolve({ dnd2024Species: cs }) : import('./dnd2024/races'),
    cc ? Promise.resolve({ dnd2024Classes: cc }) : import('./dnd2024/classes'),
    cb ? Promise.resolve({ dnd2024Backgrounds: cb }) : import('./dnd2024/backgrounds'),
    import('./dnd5e/spells'),
    import('./dnd2024/spells'),
    import('./dnd5e/equipment'),
    import('./dnd2024/conditions'),
    import('./dnd2024/classes-it'),
    import('./dnd2024/features-pt'),
    import('./dnd5e/rules'),
    import('./dnd2024/rules'),
    import('./dnd2024/prepared'),
  ]).then(([r, c, b, baseSpells, sp24, eq, cond, itMod, ptMod, rules, rules24, prep]) => {
    _species = r.dnd2024Species
    _classes = c.dnd2024Classes
    _backgrounds = b.dnd2024Backgrounds
    lsSet('dnd24-species', _species); lsSet('dnd24-classes', _classes); lsSet('dnd24-backgrounds', _backgrounds)
    _spells = sp24.toDnd2024Spells(baseSpells.spells)
    _equipment = eq.equipmentData
    _conditions = cond.dnd2024Conditions
    _featureIt = itMod.dnd2024FeatureDescriptionsIt
    _featurePt = ptMod.dnd2024FeatureDescriptionsPt
    _slots = rules.getSpellSlotsForLevel
    _halfSlots = rules24.getHalfCasterSlotsForLevel2024
    _multiSlots = rules24.getMulticlassSpellSlots2024
    _prepared = prep.getPreparedSpells2024
  }).catch((error) => {
    // Uma falha (chunk velho no cache, rede) não pode envenenar a sessão:
    // sem limpar, toda tentativa seguinte devolvia a mesma promessa
    // rejeitada e o criador nunca mais carregava dado nenhum.
    _pAll = null
    throw error
  })
  return _pAll
}

/** Etapas: 0 atributos, 1 espécie, 2 classe, 3 antecedente, 4 equipamento, 5 magias, 6 detalhes, 7 revisão. */
export async function ensureStepData(_variant: GameVariant, _step: number): Promise<void> {
  await ensureAll()
}
export async function preloadVariantData(_variant: GameVariant): Promise<void> { await ensureAll() }
export async function ensureSpellData(_variant: GameVariant): Promise<void> { await ensureAll() }
export async function ensureConditionData(_variant: GameVariant): Promise<void> { await ensureAll() }
export function isVariantLoaded(_variant: GameVariant): boolean {
  return !!(_species && _classes && _backgrounds && _spells && _prepared)
}

export function getRaces(_variant: GameVariant): readonly Race[] { return _species ?? [] }
export function getClasses(_variant: GameVariant): readonly CharacterClass[] { return _classes ?? [] }
export function getBackgrounds(_variant: GameVariant): readonly Background[] { return _backgrounds ?? [] }
export function getSpells(_variant: GameVariant): readonly Spell[] { return _spells ?? [] }
export function getEquipment(_variant: GameVariant): EquipmentSet {
  return _equipment ?? { simpleWeapons: [], martialWeapons: [], armor: [], packs: [] }
}
export function getConditions(_variant: GameVariant): readonly Condition[] { return _conditions ?? [] }
export function getCondition(_variant: GameVariant, idOrName: string): Condition | undefined {
  const q = idOrName.trim().toLowerCase()
  return getConditions(_variant).find(c =>
    c.id === q || c.name.toLowerCase() === q || c.nameIt.toLowerCase() === q)
}

export function getFeatureDescription(
  _variant: GameVariant, featureId: string, locale: string, fallback: string,
): string {
  if (locale === 'it') return _featureIt?.[featureId] ?? fallback
  if (locale === 'pt') return _featurePt?.[featureId] ?? fallback
  return fallback
}
export function getFeatureName(
  _variant: GameVariant, _featureId: string, _locale: string, fallback: string,
): string { return fallback }
export function getTraitDescription(_variant: GameVariant, traitId: string, locale: string): string {
  if (locale === 'pt') return dnd2024TraitDescriptionsPt[traitId] ?? ''
  return dnd2024TraitDescriptionsEn[traitId] ?? ''
}

// Stubs das variantes removidas: código legado compila, dados não existem.
export function getBrancaloniaSubclasses(_v: GameVariant): readonly any[] { return [] }
export function getApocalisseSubclasses(_v: GameVariant): readonly any[] { return [] }
export function getBrancaloniaRules(_v: GameVariant): any { return null }
export function getApocalisseRules(_v: GameVariant): any { return null }
export function getWhacksLevels(): readonly any[] { return [] }

export interface VariantRules {
  maxLevel: number
  currencyStandard: 'gold' | 'silver'
  shortRestDuration: string
  longRestDuration: string
}
export function getRules(_variant: GameVariant): VariantRules {
  return { maxLevel: 20, currencyStandard: 'gold', shortRestDuration: '1 hour', longRestDuration: '8 hours' }
}
export function getMaxLevel(_variant: GameVariant): number { return 20 }

export type SpellcastingMode = 'none' | 'known' | 'prepared'
export interface SpellcastingProfile {
  mode: SpellcastingMode
  cantrips: number
  spellsCount: number | null
}
const NO_MODS: Record<keyof AbilityScores, number> = { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 }

export function getSpellcastingProfile(
  className: string, level: number,
  _abilityModifiers: Record<keyof AbilityScores, number>,
  _variant: GameVariant = 'dnd2024',
): SpellcastingProfile {
  const sc = _classes?.find(c => c.id === className)?.spellcasting
  if (!sc) return { mode: 'none', cantrips: 0, spellsCount: 0 }
  const idx = Math.min(level - 1, sc.cantripsKnown.length - 1)
  const cantrips = sc.cantripsKnown[idx] ?? 0
  return { mode: 'prepared', cantrips, spellsCount: _prepared?.(className, level) ?? null }
}

export function getSpellSlots(className: string, level: number, _variant: GameVariant = 'dnd2024'): Record<number, number> {
  const cls = _classes?.find(c => c.id === className)
  if (!cls?.spellcasting || !_slots) return {}
  if (cls.spellcasting.casterType === 'half' && _halfSlots) return _halfSlots(level)
  return _slots(cls.spellcasting.casterType, level)
}
export function getCantripsKnown(className: string, level: number, variant: GameVariant = 'dnd2024'): number {
  return getSpellcastingProfile(className, level, NO_MODS, variant).cantrips
}
export function getSpellsKnownCount(
  className: string, level: number,
  abilityModifiers: Record<keyof AbilityScores, number>,
  variant: GameVariant = 'dnd2024',
): number {
  return getSpellcastingProfile(className, level, abilityModifiers, variant).spellsCount ?? 0
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getMulticlassSpellSlots(
  classes: { classId: string; level: number; casterType: any }[],
  _variant: GameVariant = 'dnd2024',
): { slots: Record<number, number>; pactSlots: Record<number, number> } {
  if (!_multiSlots) return { slots: {}, pactSlots: {} }
  return _multiSlots(classes)
}

const LANGUAGES = [
  'Common', 'Dwarvish', 'Elvish', 'Giant', 'Gnomish', 'Goblin', 'Halfling', 'Orc',
  'Abyssal', 'Celestial', 'Draconic', 'Deep Speech', 'Infernal', 'Primordial', 'Sylvan', 'Undercommon',
]
export function getAvailableLanguages(_variant: GameVariant): string[] { return LANGUAGES }

/** @internal */
export function _resetCaches(): void {
  _species = _classes = _backgrounds = _spells = _equipment = _conditions = _featureIt = _featurePt = null
  _slots = _halfSlots = _multiSlots = _prepared = null
  _pAll = null
}
