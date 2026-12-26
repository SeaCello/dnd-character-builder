import { describe, it, expect, beforeAll } from 'vitest'
import { dnd2024Conditions } from './dnd2024/conditions'
import { getConditions, getCondition, ensureConditionData, _resetCaches } from './index'
import { GAME_VARIANTS } from '@/stores/app'

/**
 * Le condizioni non c'erano: un privilegio poteva dire «il bersaglio è
 * spaventato» e l'app non sapeva dire cosa volesse dire. Questi test tengono
 * ferme le due cose che si sbagliano per prime nel rimetterci mano: il numero
 * di voci dell'edizione 2024 (l'unica del fork), e il fatto che dove la fonte
 * tace i dati tacciono.
 */

const IDS = [
  'blinded', 'charmed', 'deafened', 'exhaustion', 'frightened', 'grappled',
  'incapacitated', 'invisible', 'paralyzed', 'petrified', 'poisoned', 'prone',
  'restrained', 'stunned', 'unconscious',
]

describe('dati delle condizioni 2024', () => {
  it('quindici condizioni, id unici', () => {
    expect(dnd2024Conditions).toHaveLength(15)
    expect(dnd2024Conditions.map(c => c.id).sort()).toEqual([...IDS].sort())
    expect(new Set(dnd2024Conditions.map(c => c.id)).size).toBe(15)
  })

  it('ogni voce ha nome inglese e nome italiano', () => {
    for (const c of dnd2024Conditions) {
      expect(c.name.trim(), c.id).not.toBe('')
      expect(c.nameIt.trim(), c.id).not.toBe('')
      // Un nome italiano identico a quello inglese sarebbe una traduzione
      // mancata travestita da traduzione.
      expect(c.nameIt.toLowerCase(), c.id).not.toBe(c.name.toLowerCase())
    }
  })

  it('tutte hanno il testo', () => {
    for (const c of dnd2024Conditions) {
      expect(c.descriptionIt?.length ?? 0, c.id).toBeGreaterThan(40)
    }
  })

  it('as quinze têm nome e texto em português (terminologia SRD 5.1 PT-BR)', () => {
    const nomesPt: Record<string, string> = {
      blinded: 'Cego', charmed: 'Enfeitiçado', deafened: 'Surdo',
      exhaustion: 'Exaustão', frightened: 'Assustado', grappled: 'Agarrado',
      incapacitated: 'Incapacitado', invisible: 'Invisível',
      paralyzed: 'Paralisado', petrified: 'Petrificado',
      poisoned: 'Envenenado', prone: 'Caído', restrained: 'Contido',
      stunned: 'Atordoado', unconscious: 'Inconsciente',
    }
    for (const c of dnd2024Conditions) {
      expect(c.namePt, c.id).toBe(nomesPt[c.id])
      expect(c.descriptionPt?.length ?? 0, c.id).toBeGreaterThan(40)
      // Resumo em português, não o texto italiano copiado para o campo novo.
      expect(c.descriptionPt, c.id).not.toBe(c.descriptionIt)
    }
    expect(new Set(dnd2024Conditions.map(c => c.namePt)).size).toBe(15)
  })

  it('o texto PT guarda os números que decidem a regra', () => {
    const porId = (id: string) => dnd2024Conditions.find(c => c.id === id)!
    // Exaustão 2024: morre no nível 6, d20 reduzido em 2× nível, 1,5 m/nível.
    expect(porId('exhaustion').descriptionPt).toContain('chegar a 6')
    expect(porId('exhaustion').descriptionPt).toContain('duas vezes seu nível de exaustão')
    expect(porId('exhaustion').descriptionPt).toContain('1,5 metro')
    expect(porId('exhaustion').descriptionPt).toContain('descanso longo')
    // Crítico automático só a até 1,5 metro (paralisado e inconsciente).
    expect(porId('paralyzed').descriptionPt).toContain('acerto crítico se o atacante estiver a até 1,5 metro')
    expect(porId('unconscious').descriptionPt).toContain('acerto crítico se o atacante estiver a até 1,5 metro')
    // Incapacitado em PT não reproduz o erro da edição italiana.
    expect(porId('incapacitated').descriptionPt).toContain('condição incapacitado')
    expect(porId('incapacitated').descriptionPt).not.toContain('paralizado')
    // Petrificado: imune à condição envenenado (não a dano de veneno).
    expect(porId('petrified').descriptionPt).toContain('imune à condição envenenado')
  })

  it('l\'errore di traduzione su «Incapacitato» resta verbatim, con la nota accanto', () => {
    // L'SRD 5.2.1 italiano apre la voce dicendo «paralizzato». È sbagliato, ed
    // è quello che c'è scritto: si cita, non si corregge. L'avvertenza sta in
    // `note`, che l'interfaccia tiene staccata dal testo della fonte.
    const inc = dnd2024Conditions.find(c => c.id === 'incapacitated')!
    expect(inc.descriptionIt).toContain('"paralizzato"')
    expect(inc.note).toBeTruthy()
    expect(inc.note).toMatch(/errore di traduzione/i)
    expect(inc.descriptionIt).not.toContain(inc.note!)
  })

  it('nessuna nota redazionale finisce dentro il testo della fonte', () => {
    for (const c of dnd2024Conditions) {
      if (!c.note) continue
      expect(c.descriptionIt ?? '', c.id).not.toContain(c.note)
    }
  })
})

describe('lettura: solo 2024, argomento legato coagito', () => {
  beforeAll(async () => {
    _resetCaches()
    for (const v of GAME_VARIANTS) await ensureConditionData(v)
  })

  it('il 2024 legge le sue; una variante legata legge le stesse', () => {
    expect(getConditions('dnd2024')).toEqual(dnd2024Conditions)
    // Stato salvato/importato di un'altra variante: coagito a dnd2024, quindi
    // anche le condizioni sono quelle del 2024, tutte col testo.
    for (const v of ['dnd5e', 'brancalonia', 'apocalisse'] as const) {
      expect(getConditions(v), v).toEqual(dnd2024Conditions)
      expect(getConditions(v).filter(c => c.descriptionIt === null), v).toHaveLength(0)
    }
  })

  it('si cerca per id o per nome, in italiano o in inglese', () => {
    expect(getCondition('dnd2024', 'prone')?.id).toBe('prone')
    expect(getCondition('dnd2024', 'Prono')?.id).toBe('prone')
    expect(getCondition('dnd2024', 'prone')?.nameIt).toBe('Prono')
    expect(getCondition('dnd2024', 'spaventato')?.id).toBe('frightened')
    expect(getCondition('dnd2024', 'Frightened')?.id).toBe('frightened')
    expect(getCondition('dnd2024', 'sbagliato')).toBeUndefined()
    // E la ricerca con argomento legato trova la voce 2024, non una vecchia.
    expect(getCondition('dnd5e', 'blinded')?.descriptionIt)
      .toBe(getCondition('dnd2024', 'blinded')?.descriptionIt)
  })

  it('prima del caricamento torna una lista vuota, per qualunque argomento', () => {
    _resetCaches()
    expect(getConditions('dnd2024')).toEqual([])
    expect(getConditions('dnd5e')).toEqual([])
  })
})
